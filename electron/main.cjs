const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const { showFirstLaunchDialog, showAboutDialog } = require('./firstLaunchDialog.cjs');

const APP_NAME = 'Cursor Animator Studio';
const SINGLE_INSTANCE_LOCK = app.requestSingleInstanceLock();

if (!SINGLE_INSTANCE_LOCK) {
  app.quit();
} else {
  let mainWindow = null;

  function isSafeExternalUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1280,
      height: 820,
      minWidth: 960,
      minHeight: 640,
      title: APP_NAME,
      backgroundColor: '#1C1512',
      show: false,
      autoHideMenuBar: true,
      icon: path.join(__dirname, '..', 'dist', 'logo.png'),
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
        allowRunningInsecureContent: false,
      },
    });

    // Open external https links safely in the user's default browser
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      // Allow Google Sign-In OAuth popups to complete cleanly inside a safe popup
      if (url.includes('firebaseapp.com') || url.includes('accounts.google.com')) {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            width: 520,
            height: 680,
            webPreferences: {
              contextIsolation: true,
              nodeIntegration: false,
              sandbox: true,
            },
          },
        };
      }
      if (isSafeExternalUrl(url)) {
        shell.openExternal(url);
      }
      return { action: 'deny' };
    });

    mainWindow.webContents.on('will-navigate', (event, url) => {
      const isLocalFile = url.startsWith('file://');
      const isFirebaseAuth = url.includes('firebaseapp.com') || url.includes('accounts.google.com');
      if (!isLocalFile && !isFirebaseAuth) {
        event.preventDefault();
        if (isSafeExternalUrl(url)) {
          shell.openExternal(url);
        }
      }
    });

    const menuTemplate = [
      {
        label: 'File',
        submenu: [
          {
            label: 'Open Web Version',
            click: () => shell.openExternal('https://cursor-animator-studio.ai.studio'),
          },
          { type: 'separator' },
          { role: 'quit' },
        ],
      },
      {
        label: 'View',
        submenu: [
          { role: 'reload' },
          { role: 'resetZoom' },
          { role: 'zoomIn' },
          { role: 'zoomOut' },
          { type: 'separator' },
          { role: 'togglefullscreen' },
        ],
      },
      {
        label: 'Help',
        submenu: [
          {
            label: 'About',
            click: () =>
              showAboutDialog(mainWindow).catch((error) =>
                console.error('Unable to show the About dialog:', error),
              ),
          },
          { type: 'separator' },
          {
            label: 'Creator Hub (Anshu Kashyap)',
            click: () => shell.openExternal('https://aicreation2026.blogspot.com'),
          },
          {
            label: 'GitHub Releases',
            click: () =>
              shell.openExternal('https://github.com/anshu-kashyap-cmd/cursor-animator-studio/releases'),
          },
        ],
      },
    ];

    Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));

    mainWindow.once('ready-to-show', () => {
      mainWindow.show();
      showFirstLaunchDialog(mainWindow).catch((error) =>
        console.error('Unable to show the first-launch dialog:', error),
      );
    });

    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('com.anshukashyap.cursoranimatorstudio');
    createWindow();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
