const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('cursorDesktop', {
  isDesktop: true,
  platform: process.platform,
  appName: 'Cursor Animator Studio',
  license: 'MIT (Free)',
});
