const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');

let win;
const prisma = new PrismaClient();

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false,
    transparent: true,
    alwaysOnTop: false,
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  const url = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5175';
  win.loadURL(url);

  ipcMain.on('resize-widget', (event, { width, height }) => {
    win.setContentSize(width, height, true);
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', async () => {
  await prisma.$disconnect();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// OS Level Action: Delete File
ipcMain.handle('delete-file', async (event, filePath) => {
  try {
    await fs.promises.unlink(filePath);
    return { success: true };
  } catch (error) {
    console.error('Failed to delete file:', error);
    return { success: false, error: error.message };
  }
});

// IPC Handlers
ipcMain.handle('get-history', async () => {
  try {
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    return reports;
  } catch (error) {
    console.error('Failed to get history:', error);
    return [];
  }
});

ipcMain.handle('scan-directory', async (event, dirPath, purgeThresholdMonths = 12) => {
  try {
    const stats = {
      totalFiles: 0,
      totalSize: 0,
      riskScore: 0,
      categories: {
        Media: { count: 0, size: 0 },
        Documents: { count: 0, size: 0 },
        SourceCode: { count: 0, size: 0 },
        System: { count: 0, size: 0 },
        Trivial: { count: 0, size: 0 },
        Archive: { count: 0, size: 0 },
        Other: { count: 0, size: 0 }
      },
      largestFiles: [],
      duplicates: [],
      sensitive: []
    };

    // Comprehensive ROT Extensions mapping
    const extMap = {
      Media: ['.mp4', '.mkv', '.avi', '.mov', '.jpg', '.jpeg', '.png', '.gif', '.mp3', '.wav'],
      Documents: ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt', '.csv', '.ppt', '.pptx', '.msg', '.eml'],
      SourceCode: ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.h', '.cs', '.html', '.css', '.json', '.yaml', '.yml'],
      System: ['.sys', '.dll', '.ini', '.exe', '.bat', '.sh', '.msi'],
      Trivial: ['.log', '.tmp', '.cache', '.bak', '.old', '.DS_Store', 'Thumbs.db', '.swp', '.temp'],
      Archive: ['.zip', '.rar', '.7z', '.tar', '.gz', '.iso', '.dmg']
    };

    const getCategory = (ext) => {
      ext = ext.toLowerCase();
      for (const [cat, exts] of Object.entries(extMap)) {
        if (exts.includes(ext)) return cat;
      }
      return 'Other';
    };

    const allFiles = [];

    const walkDir = async (currentPath) => {
      let entries;
      try {
        entries = await fs.promises.readdir(currentPath, { withFileTypes: true });
      } catch (err) {
        // Skip unreadable folders (permissions etc)
        return;
      }

      for (const entry of entries) {
        const fullPath = path.join(currentPath, entry.name);
        
        if (entry.isDirectory()) {
          await walkDir(fullPath);
        } else if (entry.isFile()) {
          try {
            const fileStat = await fs.promises.stat(fullPath);
            const ext = path.extname(entry.name);
            const category = getCategory(ext);

            // Check for sensitive keywords in filename
            const isSensitive = /password|secret|key|credential|token|config|env/i.test(entry.name) || ['.env', '.pem', '.key'].includes(ext);

            stats.totalFiles++;
            stats.totalSize += fileStat.size;

            stats.categories[category].count++;
            stats.categories[category].size += fileStat.size;

            const fileData = {
              name: entry.name,
              path: fullPath,
              size: fileStat.size,
              category,
              modifiedAt: fileStat.mtime,
              accessedAt: fileStat.atime,
              isSensitive
            };

            if (isSensitive) stats.sensitive.push(fileData);
            allFiles.push(fileData);
          } catch (e) {
            // Ignore stat errors (file locked or deleted during scan)
          }
        }
      }
    };

    await walkDir(dirPath);

    // Calculate Risk Score (0-100)
    let riskPoints = 0;
    const now_date = new Date();
    const oneYearAgo_date = new Date(new Date().setFullYear(now_date.getFullYear() - 1));

    allFiles.forEach(file => {
      if (file.size > 100 * 1024 * 1024) riskPoints += 10;
      if (new Date(file.modifiedAt) < oneYearAgo_date) riskPoints += 5;
      if (['.exe', '.bat', '.sh', '.dll'].includes(path.extname(file.name).toLowerCase())) riskPoints += 2;
    });

    stats.riskScore = Math.min(100, Math.ceil((riskPoints / (stats.totalFiles || 1)) * 10));

    // Generate recommendations based on ROT (Redundant, Obsolete, Trivial)
    const now_time = new Date().getTime();
    const obsoleteMs = (purgeThresholdMonths || 12) * 30 * 24 * 60 * 60 * 1000; // Dynamic months
    const staleAccessMs = 180 * 24 * 60 * 60 * 1000; // 6 months
    
    stats.analysis = allFiles.map(file => {
      const isDuplicate = stats.duplicates.some(d => d.path === file.path);
      const isObsolete = (now_time - new Date(file.modifiedAt).getTime()) > obsoleteMs;
      const isStaleAccess = (now_time - new Date(file.accessedAt).getTime()) > staleAccessMs;
      const isTrivial = file.category === 'Trivial';
      const isLarge = file.size > 200 * 1024 * 1024;
      
      let recommendation = 'KEEP';
      let reason = 'Active Asset';
      let severity = 'low';
      
      if (file.isSensitive) {
        recommendation = 'SECURE';
        reason = 'Sensitive Intel';
        severity = 'high';
      } else if (isDuplicate) {
        recommendation = 'PURGE';
        reason = 'Redundant Duplicate';
        severity = 'medium';
      } else if (isObsolete) {
        recommendation = 'PURGE';
        reason = `Obsolete (> ${purgeThresholdMonths}m)`;
        severity = 'medium';
      } else if (isTrivial) {
        recommendation = 'PURGE';
        reason = 'Trivial Junk';
        severity = 'low';
      } else if (isStaleAccess) {
        recommendation = 'ARCHIVE';
        reason = 'Stale Access';
        severity = 'low';
      }

      return {
        ...file,
        recommendation,
        reason,
        severity
      };
    });

    // Add ROT summary for the chart
    stats.rotSummary = [
      { name: 'PURGE', value: stats.analysis.filter(f => f.recommendation === 'PURGE').reduce((acc, f) => acc + f.size, 0), color: '#ef4444' },
      { name: 'SECURE', value: stats.analysis.filter(f => f.recommendation === 'SECURE').reduce((acc, f) => acc + f.size, 0), color: '#f472b6' },
      { name: 'ARCHIVE', value: stats.analysis.filter(f => f.recommendation === 'ARCHIVE').reduce((acc, f) => acc + f.size, 0), color: '#c084fc' },
      { name: 'KEEP', value: stats.analysis.filter(f => f.recommendation === 'KEEP').reduce((acc, f) => acc + f.size, 0), color: '#10b981' }
    ].filter(s => s.value > 0);

    // Find largest 10 files (keeping this for quick glance but using analysis for the full list)
    stats.largestFiles = stats.analysis
      .sort((a, b) => b.size - a.size);

    // Save to Prisma
    const report = await prisma.report.create({
      data: {
        path: dirPath,
        totalFiles: stats.totalFiles,
        totalSize: stats.totalSize,
        content: JSON.stringify(stats)
      }
    });

    return { success: true, stats, reportId: report.id };
  } catch (error) {
    console.error('Scan Error:', error);
    return { success: false, error: error.message };
  }
});
