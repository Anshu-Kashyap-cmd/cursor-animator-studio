import React from "react";
import {
  X,
  Download,
  ShieldCheck,
  FolderOpen,
  Scale,
  ExternalLink,
  CheckCircle2,
  Monitor,
  KeyRound,
  FileCheck2,
} from "lucide-react";

interface WindowsDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RELEASES_URL =
  "https://github.com/anshu-kashyap-cmd/cursor-animator-studio/releases/latest";
const ALL_RELEASES_URL =
  "https://github.com/anshu-kashyap-cmd/cursor-animator-studio/releases";

export const WindowsDownloadModal: React.FC<WindowsDownloadModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="windows-download-title"
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-gradient-to-b from-[#241A22] via-[#1C1512] to-[#16100E] border border-[#E8793A]/35 shadow-2xl shadow-black/60 overflow-hidden text-[#F3EDE7]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10 bg-gradient-to-r from-[#E8793A]/15 via-transparent to-[#6E5A7B]/15">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#E8793A]/20 border border-[#E8793A]/40 flex items-center justify-center text-[#FFA873] shrink-0">
              <Monitor className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="windows-download-title"
                className="text-base sm:text-lg font-extrabold text-white tracking-tight"
              >
                Windows Desktop Installer (.EXE)
              </h2>
              <p className="text-xs text-[#B8ADA3]">
                Cursor Animator Studio v1.0.0 • Windows 10 / 11 (64-bit)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#B8ADA3] hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close download dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Quick specs grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <Scale className="w-4 h-4 shrink-0" />
                <span>License: 100% Free (MIT)</span>
              </div>
              <p className="text-[11px] text-[#B8ADA3] leading-relaxed">
                Free open-source MIT license for personal and commercial use. No
                subscription or hidden fees.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#FFA873]">
                <FolderOpen className="w-4 h-4 shrink-0" />
                <span>Install Path (Customizable)</span>
              </div>
              <p className="text-[11px] font-mono text-[#D6CAC0] break-all leading-relaxed">
                C:\Users\&lt;You&gt;\AppData\Local\Programs\Cursor Animator
                Studio\
              </p>
            </div>
          </div>

          {/* Publisher & Security Verification */}
          <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Publisher, Code Signing & Integrity</span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-[#D6CAC0]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-white">Publisher:</strong> Anshu
                  Kashyap (
                  <a
                    href="https://aicreation2026.blogspot.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFA873] hover:underline"
                  >
                    aicreation2026.blogspot.com
                  </a>
                  )
                </span>
              </li>
              <li className="flex items-start gap-2">
                <FileCheck2 className="w-3.5 h-3.5 text-[#FFA873] mt-0.5 shrink-0" />
                <span>
                  <strong className="text-white">SHA-256 Verification:</strong>{" "}
                  Every GitHub Release includes{" "}
                  <code className="text-[#FFA873]">SHA256SUMS.txt</code> so you
                  can verify the installer has not been tampered with.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <KeyRound className="w-3.5 h-3.5 text-sky-400 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-white">Code Signing Policy:</strong>{" "}
                  Free code signing provided by{" "}
                  <a
                    href="https://signpath.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-300 hover:underline font-semibold"
                  >
                    SignPath.io
                  </a>
                  , certificate by{" "}
                  <a
                    href="https://signpath.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-300 hover:underline font-semibold"
                  >
                    SignPath Foundation
                  </a>
                  . (Pending approval / unsigned test builds may show a Windows
                  SmartScreen prompt—verify <code className="text-[#FFA873]">SHA256SUMS.txt</code> first.)
                </span>
              </li>
            </ul>
          </div>

          {/* Installer UX highlights */}
          <div className="p-3.5 rounded-xl bg-[#E8793A]/10 border border-[#E8793A]/25 text-[11px] text-[#F3EDE7] space-y-1">
            <p className="font-bold text-[#FFA873]">
              Included in the Windows Setup Wizard:
            </p>
            <p className="text-[#D6CAC0] leading-relaxed">
              • Choose custom installation folder • Read &amp; accept MIT Free
              License • Optional Desktop &amp; Start Menu shortcuts • Sandboxed
              Chromium shell with full offline editor &amp; Google Sign-In
              support • Also available as a Portable <code className="text-white">.exe</code> (no install required).
            </p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-white/10 bg-black/25">
          <a
            href={ALL_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8ADA3] hover:text-white transition-colors"
          >
            <span>All Releases &amp; Checksums</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#E8793A] to-[#FFA873] hover:from-[#F2925C] hover:to-[#FFB787] text-[#1C1512] font-extrabold text-xs transition-all shadow-lg shadow-[#E8793A]/20"
            >
              <Download className="w-4 h-4" />
              <span>Download from GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
