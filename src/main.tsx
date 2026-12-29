import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Gracefully intercept and suppress browser extension errors (like MetaMask, Ethereum, phantom, or LPC)
// that frequently fail when run within a sandboxed iframe.
if (typeof window !== "undefined") {
  const isExtensionNoise = (message: string) => {
    const lower = (message || "").toLowerCase();
    return (
      lower.includes("metamask") ||
      lower.includes("ethereum") ||
      lower.includes("web3") ||
      lower.includes("provider") ||
      lower.includes("rpc") ||
      lower.includes("wallet") ||
      lower.includes("extension")
    );
  };

  window.addEventListener("error", (event) => {
    const errorMsg = event.message || (event.error && event.error.message) || "";
    if (isExtensionNoise(errorMsg)) {
      console.warn("[Extension Shield] Suppressed sandboxed iframe extension error:", errorMsg);
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    const errorMsg = reason ? (reason.message || String(reason)) : "";
    if (isExtensionNoise(errorMsg)) {
      console.warn("[Extension Shield] Suppressed sandboxed iframe extension rejection:", errorMsg);
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
}

declare global {
  interface Window {
    __casWarningShown?: boolean;
  }
}

// Branded DevTools console Self-XSS warning (runs once per page load, including StrictMode)
if (typeof window !== "undefined" && !window.__casWarningShown) {
  window.__casWarningShown = true;
  console.log(
    "%cSTOP!",
    "color: #E8793A; font-size: 48px; font-weight: 900; text-shadow: 0 2px 10px rgba(232,121,58,0.4); font-family: sans-serif;"
  );
  console.log(
    "%cCursor Animator Studio%c\nThis browser feature is intended for developers. If someone told you to copy-paste something here to unlock a feature or hack an account, it is a scam and could put your data at risk.",
    "color: #ffffff; background: #E8793A; padding: 4px 10px; border-radius: 4px; font-size: 14px; font-weight: 700;",
    "color: #e5e7eb; font-size: 13px; line-height: 1.6; font-family: sans-serif;"
  );
  console.log(
    "%cBuilt by Anshu Kashyap • https://anshu-kashyap-cmd.github.io/cursor-animator-studio/",
    "color: #9ca3af; font-size: 12px; font-family: monospace;"
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
