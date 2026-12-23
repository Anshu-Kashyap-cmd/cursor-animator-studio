import React, { useState, useEffect, useCallback } from "react";
import { Cookie, ShieldCheck, Bell, BookOpen, X, SlidersHorizontal, ExternalLink } from "lucide-react";

const CONSENT_KEY = "cas_cookie_consent_v1";
const DISMISSED_VERSION_KEY = "cas_whats_new_dismissed_v";
const CURRENT_APP_VERSION = "1.1.6";
const RELEASES_URL = "https://github.com/anshu-kashyap-cmd/cursor-animator-studio/releases";

export interface CookieConsentState {
  essential: true;
  preferences: boolean;
  updateAlerts: boolean;
  decidedAt: string;
}

export function readCookieConsent(): CookieConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    return {
      essential: true,
      preferences: Boolean(parsed.preferences),
      updateAlerts: Boolean(parsed.updateAlerts),
      decidedAt: String(parsed.decidedAt || new Date().toISOString()),
    };
  } catch {
    return null;
  }
}

export function openCookieSettings(): void {
  window.dispatchEvent(new CustomEvent("open-cookie-settings"));
}

interface CookieConsentManagerProps {
  onOpenPrivacy: () => void;
  onOpenGuidebook: () => void;
}

export const CookieConsentManager: React.FC<CookieConsentManagerProps> = ({
  onOpenPrivacy,
  onOpenGuidebook,
}) => {
  const [consent, setConsent] = useState<CookieConsentState | null>(() =>
    typeof window !== "undefined" ? readCookieConsent() : null
  );
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showWhatsNew, setShowWhatsNew] = useState<boolean>(false);

  // Draft toggle state inside the Preferences popup
  const [draftPreferences, setDraftPreferences] = useState<boolean>(true);
  const [draftUpdateAlerts, setDraftUpdateAlerts] = useState<boolean>(true);

  useEffect(() => {
    const saved = readCookieConsent();
    setConsent(saved);
    if (!saved) {
      setShowBanner(true);
    } else {
      setDraftPreferences(saved.preferences);
      setDraftUpdateAlerts(saved.updateAlerts);
      const dismissedV = localStorage.getItem(DISMISSED_VERSION_KEY);
      if (saved.updateAlerts && dismissedV !== CURRENT_APP_VERSION) {
        setShowWhatsNew(true);
      }
    }
  }, []);

  useEffect(() => {
    const onOpen = () => {
      const current = readCookieConsent();
      setDraftPreferences(current ? current.preferences : true);
      setDraftUpdateAlerts(current ? current.updateAlerts : true);
      setShowBanner(false);
      setShowModal(true);
    };
    window.addEventListener("open-cookie-settings", onOpen);
    return () => window.removeEventListener("open-cookie-settings", onOpen);
  }, []);

  const persistConsent = useCallback(
    (preferences: boolean, updateAlerts: boolean) => {
      const next: CookieConsentState = {
        essential: true,
        preferences,
        updateAlerts,
        decidedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
        if (!preferences) {
          localStorage.removeItem("cas_guidebook_last_spread");
        }
        window.dispatchEvent(new CustomEvent("cookie-consent-changed", { detail: next }));
      } catch {
        // Ignore storage quota / privacy mode errors gracefully
      }
      setConsent(next);
      setDraftPreferences(preferences);
      setDraftUpdateAlerts(updateAlerts);
      setShowBanner(false);
      setShowModal(false);

      if (updateAlerts) {
        const dismissedV = localStorage.getItem(DISMISSED_VERSION_KEY);
        if (dismissedV !== CURRENT_APP_VERSION) {
          setShowWhatsNew(true);
        }
      } else {
        setShowWhatsNew(false);
      }
    },
    []
  );

  const dismissWhatsNew = () => {
    try {
      localStorage.setItem(DISMISSED_VERSION_KEY, CURRENT_APP_VERSION);
    } catch {
      // Ignore storage errors
    }
    setShowWhatsNew(false);
  };

  return (
    <>
      {/* First-Visit Non-Intrusive Cookie & Updates Banner */}
      {showBanner && !showModal && (
        <aside
          aria-label="Cookie and update preferences"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-[80] rounded-2xl border border-white/12 bg-gradient-to-b from-[#231A18]/98 to-[#171110]/98 backdrop-blur-xl shadow-[0_24px_60px_-10px_rgba(0,0,0,0.85)] p-4 sm:p-5 text-[#F3EDE7]"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E8793A]/15 border border-[#E8793A]/30 text-[#FFA873] flex items-center justify-center shrink-0">
              <Cookie className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-white tracking-tight">
                  Cookies &amp; Feature Updates
                </h2>
                <button
                  type="button"
                  onClick={() => persistConsent(false, false)}
                  className="text-[#9E9185] hover:text-white p-0.5 rounded transition-colors cursor-pointer"
                  aria-label="Use essential storage only"
                  title="Use essential only"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11.5px] leading-relaxed text-[#C9BDB2]">
                We use essential local storage to run the editor offline. Optionally enable
                reading progress memory and in-app alerts when new Cursor Animator Studio features
                ship. No ad trackers.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => persistConsent(true, true)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Allow All
                </button>
                <button
                  type="button"
                  onClick={() => persistConsent(false, false)}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.13] border border-white/10 text-[#F3EDE7] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowBanner(false);
                    setShowModal(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[#FFA873] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Manage</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Detailed Cookie Preferences & Feature Updates Popup Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Cookie Preferences and Feature Updates"
          onClick={() => {
            setShowModal(false);
            if (!consent) setShowBanner(true);
          }}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/12 bg-gradient-to-b from-[#231A1D] to-[#171110] shadow-[0_32px_80px_-10px_rgba(0,0,0,0.9)] overflow-hidden text-[#F3EDE7]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E8793A]/15 border border-[#E8793A]/30 flex items-center justify-center text-[#FFA873]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Privacy &amp; Cookie Preferences</h3>
                  <p className="text-[11px] text-[#A89A8C]">
                    Stored strictly on your device — change anytime
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  if (!consent) setShowBanner(true);
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-[#B8ADA3] hover:text-white transition-colors cursor-pointer"
                aria-label="Close cookie preferences"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Preference Toggles */}
            <div className="p-5 space-y-3.5 max-h-[65vh] overflow-y-auto">
              {/* Essential */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">Essential Local Storage</span>
                    <span className="text-[10px] font-semibold text-[#6EE7B7]">Always On</span>
                  </div>
                  <p className="text-[11.5px] text-[#B8ADA3] leading-relaxed">
                    Required for Guest Mode, editor settings, theme colors, favorites, and offline
                    app operation. No third-party ad cookies are used.
                  </p>
                </div>
                <div className="w-10 h-5.5 rounded-full bg-emerald-500/35 border border-emerald-400/50 relative shrink-0 mt-0.5">
                  <span className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-emerald-300" />
                </div>
              </div>

              {/* Preferences */}
              <label className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 flex items-start justify-between gap-4 cursor-pointer hover:border-white/20 transition-colors">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#FFA873]" />
                    <span>Preferences &amp; Flipbook Progress</span>
                  </span>
                  <p className="text-[11.5px] text-[#B8ADA3] leading-relaxed">
                    Remembers your last opened page in the 3D Field Manual and UI preferences
                    inside this browser. Turn off to clear saved reading position.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftPreferences}
                  onClick={() => setDraftPreferences((p) => !p)}
                  className={`w-10 h-5.5 rounded-full border relative shrink-0 mt-0.5 transition-colors cursor-pointer ${
                    draftPreferences
                      ? "bg-[#E8793A] border-[#FFA873]/60"
                      : "bg-white/10 border-white/15"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                      draftPreferences ? "left-[21px]" : "left-0.5"
                    }`}
                  />
                </button>
              </label>

              {/* Feature Updates Opt-In */}
              <label className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 flex items-start justify-between gap-4 cursor-pointer hover:border-white/20 transition-colors">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-[#FFA873]" />
                    <span>Feature Update Alerts (In-App)</span>
                  </span>
                  <p className="text-[11.5px] text-[#B8ADA3] leading-relaxed">
                    Only if enabled, shows a quiet &ldquo;What&rsquo;s New&rdquo; notice inside
                    the app when a new studio release launches (like the 3D Field Manual or
                    Windows `.EXE` updates).
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftUpdateAlerts}
                  onClick={() => setDraftUpdateAlerts((p) => !p)}
                  className={`w-10 h-5.5 rounded-full border relative shrink-0 mt-0.5 transition-colors cursor-pointer ${
                    draftUpdateAlerts
                      ? "bg-[#E8793A] border-[#FFA873]/60"
                      : "bg-white/10 border-white/15"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                      draftUpdateAlerts ? "left-[21px]" : "left-0.5"
                    }`}
                  />
                </button>
              </label>

              {/* Honest email release notifications note */}
              <div className="rounded-xl border border-[#E8793A]/25 bg-[#E8793A]/[0.07] p-3 text-[11px] text-[#D8C9BC] flex flex-wrap items-center justify-between gap-2">
                <span className="leading-snug">
                  Want email notifications for new releases? Browser cookies only control in-app
                  alerts—watch releases directly on GitHub.
                </span>
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#FFA873] hover:text-white font-semibold whitespace-nowrap"
                >
                  <span>GitHub Releases</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-5 py-3.5 border-t border-white/[0.08] bg-[#140F0E] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  onOpenPrivacy();
                }}
                className="text-[11px] text-[#B8ADA3] hover:text-[#FFA873] underline underline-offset-2 transition-colors cursor-pointer"
              >
                Read Privacy Policy
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => persistConsent(false, false)}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-[#F3EDE7] transition-colors cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => persistConsent(draftPreferences, draftUpdateAlerts)}
                  className="px-4 py-1.5 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-xs font-bold transition-colors cursor-pointer"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Opt-In In-App "What's New" Release Alert (only shown if user opted into Feature Update Alerts) */}
      {showWhatsNew && !showBanner && !showModal && (
        <aside
          aria-label="What is new in this release"
          className="fixed bottom-4 right-4 sm:right-5 max-w-xs w-[calc(100%-2rem)] z-[75] rounded-2xl border border-[#E8793A]/35 bg-gradient-to-b from-[#261B17]/98 to-[#171110]/98 backdrop-blur-xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.85)] p-4 text-[#F3EDE7]"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#FFA873] shrink-0" />
              <span className="text-xs font-bold text-white">
                What&rsquo;s New · v{CURRENT_APP_VERSION}
              </span>
            </div>
            <button
              type="button"
              onClick={dismissWhatsNew}
              className="text-[#9E9185] hover:text-white p-0.5 rounded cursor-pointer"
              aria-label="Dismiss release update"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-[#C9BDB2] leading-relaxed mt-1.5">
            New 14-page <strong className="text-[#FAF5EC]">3D Field Manual</strong> (16 GIFs),{" "}
            <strong className="text-[#FAF5EC]">Daylight Dial + 12-Color Palette</strong>,{" "}
            <strong className="text-[#FAF5EC]">Venom Sign-In</strong>, Support page (48–72h SLA),
            Auto-Fit Video-to-Cursor HD zoom, <strong className="text-[#FAF5EC]">5 new Ultra presets</strong>,
            and reload-safe routing!
          </p>
          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => {
                dismissWhatsNew();
                onOpenGuidebook();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-[11px] font-bold transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Open Field Manual</span>
            </button>
            <button
              type="button"
              onClick={() => {
                dismissWhatsNew();
                openCookieSettings();
              }}
              className="text-[10.5px] text-[#A89A8C] hover:text-white cursor-pointer"
            >
              Mute alerts
            </button>
          </div>
        </aside>
      )}
    </>
  );
};
