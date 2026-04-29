const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  resizeWidget: (width, height) => ipcRenderer.send('resize-widget', { width, height })
});
