const { app, BrowserWindow, shell, Menu } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { showFirstLaunchDialog, showAboutDialog } = require('./firstLaunchDialog.cjs');

const APP_NAME = 'Cursor Animator Studio';
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const SINGLE_INSTANCE_LOCK = app.requestSingleInstanceLock();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

if (!SINGLE_INSTANCE_LOCK) {
  app.quit();
} else {
  let mainWindow = null;
  let localServer = null;
  let localOrigin = '';

  function isSafeExternalUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function isFirebaseAuthUrl(rawUrl) {
    try {
      const host = new URL(rawUrl).hostname.toLowerCase();
      return (
        host === 'accounts.google.com' ||
        host.endsWith('.firebaseapp.com') ||
        host.endsWith('.google.com')
      );
    } catch {
      return false;
    }
  }

  function startLocalStaticServer() {
    return new Promise((resolve, reject) => {
      const server = http.createServer((req, res) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405);
          res.end('Method Not Allowed');
          return;
        }

        let reqPath = '/';
        try {
          reqPath = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
        } catch {
          res.writeHead(400);
          res.end('Bad Request');
          return;
        }

        if (reqPath === '/') {
          reqPath = '/index.html';
        }

        const safePath = path.resolve(DIST_DIR, '.' + reqPath);
        if (!safePath.startsWith(DIST_DIR + path.sep) && safePath !== DIST_DIR) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }

        let targetFile = safePath;
        if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
          // SPA fallback for client-side routes without file extensions
          if (!path.extname(reqPath)) {
            targetFile = path.join(DIST_DIR, 'index.html');
          } else {
            res.writeHead(404);
            res.end('Not Found');
            return;
          }
        }

        const ext = path.extname(targetFile).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, {
          'Content-Type': contentType,
          'X-Content-Type-Options': 'nosniff',
        });

        if (req.method === 'HEAD') {
          res.end();
          return;
        }

        fs.createReadStream(targetFile)
          .on('error', () => {
            if (!res.headersSent) res.writeHead(500);
            res.end('Internal Error');
          })
          .pipe(res);
      });

      server.on('error', reject);
      // Bind strictly to loopback so the app is never exposed on the LAN/internet.
      // Using "http://localhost:<port>" ensures Firebase Google Sign-In works out of the box.
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          localServer = server;
          localOrigin = `http://localhost:${addr.port}`;
          resolve(localOrigin);
        } else {
          reject(new Error('Failed to obtain local server port.'));
        }
      });
    });
  }

  function createWindow(startUrl) {
    mainWindow = new BrowserWindow({
      width: 1280,
      height: 820,
      minWidth: 960,
      minHeight: 640,
      title: APP_NAME,
      backgroundColor: '#1C1512',
      show: false,
      autoHideMenuBar: true,
      icon: path.join(DIST_DIR, 'logo.png'),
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
      if (isFirebaseAuthUrl(url)) {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            width: 520,
            height: 680,
            autoHideMenuBar: true,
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
      const isAppOrigin = Boolean(localOrigin) && url.startsWith(localOrigin);
      const isLocalFile = url.startsWith('file://');
      const isFirebaseAuth = isFirebaseAuthUrl(url);
      if (!isAppOrigin && !isLocalFile && !isFirebaseAuth) {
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
            click: () => shell.openExternal('https://anshu-kashyap-cmd.github.io/cursor-animator-studio/'),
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
            label: 'Project Page (Cursor Animator Studio)',
            click: () => shell.openExternal('https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html'),
          },
          {
            label: 'More Projects / Creator Hub (Anshu Kashyap)',
            click: () => shell.openExternal('https://anshukashyapdev.blogspot.com'),
          },
          {
            label: 'Support & Contact',
            click: () => shell.openExternal('https://anshukashyapdev.blogspot.com/p/support.html'),
          },
          {
            label: 'Code Signing & Security Policy',
            click: () => shell.openExternal('https://anshukashyapdev.blogspot.com/p/code-signing-policy.html'),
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

    if (startUrl) {
      mainWindow.loadURL(startUrl);
    } else {
      mainWindow.loadFile(path.join(DIST_DIR, 'index.html'));
    }
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.on('before-quit', () => {
    if (localServer) {
      localServer.close();
      localServer = null;
    }
  });

  app.whenReady().then(async () => {
    app.setAppUserModelId('com.anshukashyap.cursoranimatorstudio');
    try {
      const origin = await startLocalStaticServer();
      createWindow(`${origin}/index.html`);
    } catch (error) {
      console.error('Unable to start local desktop server, falling back to file://:', error);
      createWindow(null);
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
