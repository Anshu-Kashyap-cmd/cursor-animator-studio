import React, { useState } from "react";
import {
  X,
  Chrome,
  Sparkles,
  Loader2,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import firebaseConfig from "../../firebase-applet-config.json";
import { VenomButton } from "./ui/venom-button.tsx";

interface AuthModalProps {
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onGuestSignIn?: (name: string) => void;
}

const FIREBASE_PROJECT_ID = firebaseConfig.projectId || "";
const GITHUB_PAGES_HOST = "anshu-kashyap-cmd.github.io";
const GITHUB_PAGES_URL = "https://anshu-kashyap-cmd.github.io/cursor-animator-studio/";
const AUTHORIZED_DOMAINS_URL = FIREBASE_PROJECT_ID
  ? `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`
  : "https://console.firebase.google.com/";

function getCurrentAuthHost(): string {
  const hostname = typeof window !== "undefined" ? window.location.hostname.trim() : "";
  return hostname || GITHUB_PAGES_HOST;
}

function getReadableAuthError(
  err: any,
  authorizedHost: string
): { message: string; isUnauthorizedDomain?: boolean } {
  const code = typeof err?.code === "string" ? err.code : "";
  const rawMessage = typeof err?.message === "string" ? err.message : "";

  if (code === "auth/unauthorized-domain") {
    return {
      isUnauthorizedDomain: true,
      message: `Domain "${authorizedHost}" is not authorized for Google Sign-In yet. Add this exact host (without https:// or a path) in Firebase Console → Authentication → Settings → Authorized domains (project: ${FIREBASE_PROJECT_ID}).`,
    };
  }
  if (code === "auth/popup-blocked") {
    return {
      message:
        `Google Sign-In popup was blocked. Open the GitHub Pages app in a full browser tab: ${GITHUB_PAGES_URL}`,
    };
  }
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return {
      message:
        "Sign-in was cancelled before completion. Click Continue with Google whenever you are ready.",
    };
  }
  if (code === "auth/network-request-failed") {
    return {
      message:
        "Network error while contacting Google Sign-In. Please check your internet connection and try again.",
    };
  }
  if (code === "auth/operation-not-allowed") {
    return {
      message:
        "Google Sign-In provider is currently disabled in the Firebase project configuration. Enable Google under Authentication → Sign-in method in Firebase Console.",
    };
  }
  if (code === "auth/operation-not-supported-in-this-environment") {
    return {
      message:
        "Google Sign-In requires an http:// or https:// page (not file://). Please update to the latest Windows .EXE release or sign in at https://anshu-kashyap-cmd.github.io/cursor-animator-studio/.",
    };
  }

  // Handle structured Firestore profile write error JSON
  if (rawMessage.startsWith("{") && rawMessage.includes('"operationType"')) {
    try {
      const parsed = JSON.parse(rawMessage);
      return {
        message: `Signed in with Google, but cloud profile sync failed (${parsed.path || "users"}): ${parsed.error || "Permission denied"}.`,
      };
    } catch {
      // Fall through to generic message
    }
  }

  if (code || rawMessage) {
    return {
      message:       `Google Sign-In failed${code ? ` (${code})` : ""}: ${rawMessage || `Please try again at ${GITHUB_PAGES_URL}`}`,
    };
  }

  return {
    message:
      `Google Sign-In could not be completed. Please try again in a full browser tab at ${GITHUB_PAGES_URL}`,
  };
}

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onGoogleSignIn,
  onGuestSignIn,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; isUnauthorizedDomain?: boolean } | null>(
    null
  );
  const [copiedHost, setCopiedHost] = useState(false);

  const currentHost = getCurrentAuthHost();

  const handleCopyHost = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(currentHost).then(() => {
        setCopiedHost(true);
        setTimeout(() => setCopiedHost(false), 2000);
      });
    }
  };

  const handleGoogleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      await onGoogleSignIn();
    } catch (err: any) {
      setError(getReadableAuthError(err, currentHost));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-gradient-to-b from-[#241A22] to-[#1C1512] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top visual gradient line */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#E8793A] via-[#8A2BE2] to-[#FF1493]" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 select-none">
          <div className="space-y-0.5">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#E8793A]" />
              <span>Studio Account Access</span>
            </h3>
            <p className="text-[10px] text-[#B8ADA3]">
              Free to use • No sign-in required for local exports
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-all cursor-pointer"
            aria-label="Close sign-in dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="space-y-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-200 leading-relaxed">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <span>{error.message}</span>
              </div>

              {error.isUnauthorizedDomain && (
                <div className="flex flex-wrap items-center gap-2 pl-6 pt-0.5">
                  <button
                    type="button"
                    onClick={handleCopyHost}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] font-bold text-white cursor-pointer"
                  >
                    {copiedHost ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedHost ? "Copied!" : `Copy ${currentHost}`}</span>
                  </button>
                  <a
                    href={AUTHORIZED_DOMAINS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8793A]/20 hover:bg-[#E8793A]/30 border border-[#E8793A]/40 text-[10px] font-bold text-[#FFA873]"
                  >
                    <span>Open Firebase Settings</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          )}

          <div className="space-y-4 py-1">
            <div className="text-xs text-[#B8ADA3] leading-relaxed space-y-2.5">
              <p>
                Cursor Animator Studio is completely free to use. Create and export <strong className="text-white">.CUR / .ANI / .ZIP</strong> locally without signing in, or sign in with Google (optional) to sync projects to the cloud and publish to the Community Gallery.
              </p>
              <div className="p-3 rounded-xl bg-[#E8793A]/5 border border-[#E8793A]/15 text-[11px] text-[#E8793A]/90 space-y-1.5">
                <p>
                  🌐 <strong>GitHub Pages app:</strong>{" "}
                  <a
                    href={GITHUB_PAGES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-bold text-white hover:text-[#FFA873]"
                  >
                    anshu-kashyap-cmd.github.io/cursor-animator-studio
                  </a>
                </p>
                <p className="text-[10px] text-[#B8ADA3]">
                  If this embedded preview shows an empty domain or blocks the Google popup, open the GitHub Pages app above in a full browser tab.
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="py-1 overflow-visible">
                <VenomButton
                  onClick={handleGoogleClick}
                  disabled={loading}
                  fullWidth
                  size="lg"
                  symbioteColor="#120E14"
                  accentColor="#E8793A"
                  floodOnClick
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#FFA873]" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <Chrome className="w-4 h-4 text-[#FFA873]" />
                      <span>Continue with Google</span>
                    </>
                  )}
                </VenomButton>
              </div>

              {onGuestSignIn && (
                <button
                  type="button"
                  onClick={() => onGuestSignIn("Guest Creator")}
                  className="w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-[#F3EDE7] font-semibold rounded-xl text-xs transition-all cursor-pointer"
                >
                  Continue as Guest (Local Export)
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/40 border-t border-white/5 flex items-center justify-between text-[10px] text-neutral-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Protected by Firebase Google Auth</span>
          </span>
          <span className="text-neutral-500">Free to use • Optional Cloud Sync &amp; Gallery</span>
        </div>
      </div>
    </div>
  );
};

