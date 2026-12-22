; Custom NSIS branding script for Cursor Animator Studio
; Author: Anshu Kashyap (https://aicreation2026.blogspot.com)
; Theme: Dark Gaming Studio Console Installer

!ifndef BUILD_UNINSTALLER
  !define MUI_WELCOMEPAGE_TITLE "Cursor Animator Studio v${VERSION} Setup"
  !define MUI_WELCOMEPAGE_TITLE_3LINES
  !define MUI_WELCOMEPAGE_TEXT "Welcome to Cursor Animator Studio v${VERSION}$\r$\n$\r$\nCreated by Anshu Kashyap$\r$\nOfficial Hub: https://aicreation2026.blogspot.com$\r$\nLive Web App: https://anshu-kashyap-cmd.github.io/cursor-animator-studio/$\r$\n$\r$\nDesign animated Windows .ANI & .CUR cursors, convert video clips with Chroma Keying, preview live hotspots, and export 1-click install.inf cursor themes.$\r$\n$\r$\nLicense: 100% Free & Open-Source (MIT License)$\r$\nClick Next to choose your install folder and continue."

  !define MUI_FINISHPAGE_TITLE "Cursor Animator Studio Is Ready!"
  !define MUI_FINISHPAGE_TEXT "Installation completed successfully.$\r$\n$\r$\nPublisher: Anshu Kashyap$\r$\nSupport & Updates: https://aicreation2026.blogspot.com$\r$\n$\r$\nYou can launch Cursor Animator Studio now or anytime from your Desktop / Start Menu shortcut."
  !define MUI_FINISHPAGE_LINK "Visit Creator Hub (aicreation2026.blogspot.com)"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://aicreation2026.blogspot.com"
!endif

!macro customInit
  MessageBox MB_OKCANCEL|MB_ICONINFORMATION "Official Cursor Animator Studio build$\r$\n$\r$\nPublisher: Anshu Kashyap$\r$\nOfficial Hub: https://aicreation2026.blogspot.com$\r$\nLive Web App: https://anshu-kashyap-cmd.github.io/cursor-animator-studio/$\r$\nLicense: MIT (Free)$\r$\n$\r$\nClick OK to continue installation." IDOK +2
  Abort
!macroend

!macro customInstall
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "Publisher" "Anshu Kashyap"
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "URLInfoAbout" "https://aicreation2026.blogspot.com"
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "HelpLink" "https://anshu-kashyap-cmd.github.io/cursor-animator-studio/"
  WriteRegStr SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINSTALL_APP_KEY}" "Comments" "Free Open-Source Windows Cursor Studio (MIT License) by Anshu Kashyap"
!macroend

!macro customUnInstall
  ; Preserve user projects/settings on uninstall unless explicitly removed
!macroend
