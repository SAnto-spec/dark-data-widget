const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  resizeWidget: (width, height) => ipcRenderer.send('resize-widget', { width, height }),
  scanDirectory: (path) => ipcRenderer.invoke('scan-directory', path),
  getHistory: () => ipcRenderer.invoke('get-history'),
  deleteFile: (path) => ipcRenderer.invoke('delete-file', path)
});
