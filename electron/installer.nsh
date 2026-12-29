; Custom NSIS branding script for Cursor Animator Studio
; Author: Anshu Kashyap (https://anshukashyapdev.blogspot.com)
; Theme: Dark Gaming Studio Console Installer

!ifndef BUILD_UNINSTALLER
  !define MUI_WELCOMEPAGE_TITLE "Cursor Animator Studio v${VERSION} Setup"
  !define MUI_WELCOMEPAGE_TITLE_3LINES
  !define MUI_WELCOMEPAGE_TEXT "Welcome to Cursor Animator Studio v${VERSION}$\r$\n$\r$\nCreated by Anshu Kashyap$\r$\nProject Page: https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html$\r$\nMore Projects: https://anshukashyapdev.blogspot.com$\r$\nLive Web App: https://anshu-kashyap-cmd.github.io/cursor-animator-studio/$\r$\n$\r$\nDesign animated Windows .ANI & .CUR cursors, convert video clips with Chroma Keying, preview live hotspots, and export 1-click install.inf cursor themes.$\r$\n$\r$\nFree to use • No sign-in required for local exports (MIT License)$\r$\nClick Next to choose your install folder and continue."

  !define MUI_FINISHPAGE_TITLE "Cursor Animator Studio Is Ready!"
  !define MUI_FINISHPAGE_TEXT "Installation completed successfully.$\r$\n$\r$\nPublisher: Anshu Kashyap$\r$\nSupport & Updates: https://anshukashyapdev.blogspot.com/p/support.html$\r$\n$\r$\nYou can launch Cursor Animator Studio now or anytime from your Desktop / Start Menu shortcut."
  !define MUI_FINISHPAGE_LINK "Visit Cursor Animator Studio Page"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html"
!endif

!macro customInit
  MessageBox MB_OKCANCEL|MB_ICONINFORMATION "Official Cursor Animator Studio build$\r$\n$\r$\nPublisher: Anshu Kashyap$\r$\nProject Page: https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html$\r$\nMore Projects: https://anshukashyapdev.blogspot.com$\r$\nLive Web App: https://anshu-kashyap-cmd.github.io/cursor-animator-studio/$\r$\nLicense: MIT (Free to use • No sign-in required for local exports)$\r$\n$\r$\nClick OK to continue installation." IDOK +2
  Abort
!macroend

!macro customInstall
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "Publisher" "Anshu Kashyap"
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "URLInfoAbout" "https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html"
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "HelpLink" "https://anshukashyapdev.blogspot.com/p/support.html"
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "Comments" "Free Open-Source Windows Cursor Studio (MIT License — Optional Cloud Sync) by Anshu Kashyap"
!macroend

!macro customUnInstall
  ; Preserve user projects/settings on uninstall unless explicitly removed
!macroend
