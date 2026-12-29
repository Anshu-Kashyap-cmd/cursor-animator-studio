const fs = require('fs/promises');
const path = require('path');
const { app, dialog, shell } = require('electron');

const PROJECT_PAGE_URL = 'https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html';
const OFFICIAL_URL = 'https://anshukashyapdev.blogspot.com';
const SUPPORT_URL = 'https://anshukashyapdev.blogspot.com/p/support.html';
const WEB_APP_URL = 'https://anshu-kashyap-cmd.github.io/cursor-animator-studio/';
const RELEASES_URL = 'https://github.com/anshu-kashyap-cmd/cursor-animator-studio/releases';
const ALLOWED_EXTERNAL_URLS = new Set([PROJECT_PAGE_URL, OFFICIAL_URL, SUPPORT_URL, WEB_APP_URL, RELEASES_URL]);

function getMarkerPath() {
  return path.join(app.getPath('userData'), 'install-meta.json');
}

async function openAllowedExternal(url) {
  if (!ALLOWED_EXTERNAL_URLS.has(url) || !url.startsWith('https://')) return;
  try {
    await shell.openExternal(url);
  } catch (error) {
    console.error('Unable to open the official Cursor Animator Studio link:', error);
  }
}

async function showWelcomeDialog(parent) {
  const options = {
    type: 'info',
    title: 'Welcome to Cursor Animator Studio',
    message: 'Official Build by Anshu Kashyap',
    detail:
      `Version: ${app.getVersion()}\n` +
      'License: MIT (Free to use • No sign-in required for local exports)\n' +
      `Project Page: ${PROJECT_PAGE_URL}\n` +
      `More Projects: ${OFFICIAL_URL}\n` +
      `Support: ${SUPPORT_URL}\n` +
      `Live Web App: ${WEB_APP_URL}\n\n` +
      'Cursor Animator Studio is completely free to use. Create and export locally without signing in, or sign in with Google (optional) for Cloud Sync and Gallery publishing.\n\n' +
      'Quick tip: export animated .ANI, static .CUR, Web CSS/JS, or .ZIP + install.inf cursor themes.',
    buttons: ['Start Creating', 'Project Page', 'GitHub Releases'],
    defaultId: 0,
    cancelId: 0,
    noLink: true,
  };
  const result = parent
    ? await dialog.showMessageBox(parent, options)
    : await dialog.showMessageBox(options);

  if (result.response === 1) await openAllowedExternal(PROJECT_PAGE_URL);
  if (result.response === 2) await openAllowedExternal(RELEASES_URL);
}

async function showFirstLaunchDialog(parent) {
  const markerPath = getMarkerPath();
  try {
    const marker = JSON.parse(await fs.readFile(markerPath, 'utf8'));
    if (marker && marker.welcomeShown === true) return;
  } catch (error) {
    if (!error || error.code !== 'ENOENT') {
      console.error('Unable to read first-launch marker:', error);
    }
  }

  try {
    await fs.mkdir(path.dirname(markerPath), { recursive: true });
    await fs.writeFile(
      markerPath,
      JSON.stringify({ welcomeShown: true, version: app.getVersion(), shownAt: new Date().toISOString() }, null, 2),
      'utf8',
    );
  } catch (error) {
    console.error('Unable to save first-launch marker:', error);
  }

  await showWelcomeDialog(parent);
}

module.exports = { showFirstLaunchDialog, showAboutDialog: showWelcomeDialog };
