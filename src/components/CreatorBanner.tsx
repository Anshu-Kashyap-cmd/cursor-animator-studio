import React, { useState } from "react";
import { Sparkles, Globe, ExternalLink, Check, Copy, Crown, Heart } from "lucide-react";
import logoAsset from "../assets/logo.png";

interface CreatorBannerProps {
  variant?: "full" | "compact" | "footer";
}

export const CreatorBanner: React.FC<CreatorBannerProps> = ({ variant = "full" }) => {
  const [copied, setCopied] = useState(false);
  const projectPageUrl = "https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html";
  const portalUrl = "https://anshukashyapdev.blogspot.com";
  const displayUrl = "anshukashyapdev.blogspot.com";
  const liveAppUrl = "https://anshu-kashyap-cmd.github.io/cursor-animator-studio/";
  const displayLiveApp = "anshu-kashyap-cmd.github.io";
  const creatorName = "Anshu Kashyap";

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(liveAppUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (variant === "compact") {
    return (
      <div className="w-full max-w-full p-4 rounded-xl bg-gradient-to-r from-[#2A1810]/90 via-[#1C1512] to-[#2E1838]/90 border border-[#E8793A]/40 shadow-lg shadow-[#E8793A]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left overflow-hidden">
        <div className="flex items-center space-x-3 min-w-0 max-w-full">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#E8793A] to-[#FFB787] p-0.5 shadow-md shadow-[#E8793A]/30 flex-shrink-0 overflow-hidden">
            <div className="w-full h-full rounded-[10px] bg-[#1C1512] flex items-center justify-center overflow-hidden">
              <img src={logoAsset} alt="Cursor Animator Studio Logo" width={32} height={32} loading="lazy" decoding="async" className="w-full h-full object-contain p-1" />
            </div>
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#E8793A] block">
              Creator & Developer
            </span>
            <span className="text-base font-black text-white tracking-wide">
              {creatorName}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 min-w-0 max-w-full">
          <a
            href={liveAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition-all cursor-pointer whitespace-nowrap"
            title="Live Web Application"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"></span>
            <span>Live Web App</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>
          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/40 text-pink-300 font-bold text-xs transition-all cursor-pointer whitespace-nowrap"
            title="Sponsor & Support"
          >
            <Heart className="w-3 h-3 fill-current text-pink-400 flex-shrink-0" />
            <span>Sponsor</span>
          </a>
          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] font-black text-xs tracking-wide shadow-md shadow-[#E8793A]/20 transition-all cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{displayUrl}</span>
            <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full my-8 relative group">
      {/* Ambient background glow */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#E8793A]/40 via-[#FF9F5A]/20 to-[#A855F7]/40 rounded-3xl blur-xl opacity-75 group-hover:opacity-100 transition duration-500 pointer-events-none"></div>

      {/* Main card */}
      <div className="relative w-full max-w-full p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#241510] via-[#1A1211] to-[#251329] border-2 border-[#E8793A]/60 shadow-[0_0_40px_rgba(232,121,58,0.25)] backdrop-blur-2xl overflow-hidden">
        {/* Subtle decorative grid background */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, #FFF 1px, transparent 0)",
            backgroundSize: "24px 24px"
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 min-w-0 max-w-full">
          {/* Left section: Creator Identity */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left min-w-0 max-w-full flex-1">
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-[#E8793A] via-[#FFA873] to-[#FFD1A4] p-1 shadow-xl shadow-[#E8793A]/30 transform group-hover:rotate-3 transition-transform duration-300">
                <div className="w-full h-full rounded-[14px] bg-[#1C1512] flex items-center justify-center p-1.5 overflow-hidden">
                  <img src={logoAsset} alt="Cursor Animator Studio Logo" width={64} height={64} loading="lazy" decoding="async" className="w-full h-full object-contain filter drop-shadow-md" />
                </div>
              </div>
              <div className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-400 to-orange-500 text-black p-1.5 rounded-full shadow-md animate-bounce">
                <Crown className="w-3.5 h-3.5 fill-current" />
              </div>
            </div>

            <div className="space-y-1.5 min-w-0 max-w-full">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E8793A]/20 border border-[#E8793A]/50 text-[#FFA873] text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-[#E8793A] flex-shrink-0" />
                <span>Lead Architect & Creator</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight text-white drop-shadow-lg leading-tight">
                <span className="bg-gradient-to-r from-white via-[#FFD1A4] to-[#FFA873] bg-clip-text text-transparent">
                  {creatorName}
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-[#D6CAC0] font-medium max-w-lg leading-relaxed">
                Empowering creators worldwide with modern AI studio tools, custom animation suites, and digital experiences.
              </p>
            </div>
          </div>

          {/* Right section: Website Button & Copy Feature */}
          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 sm:gap-3 w-full lg:w-auto lg:max-w-[52%] min-w-0 max-w-full">
            {/* Live Web App Button */}
            <a
              href={liveAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto max-w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border-2 border-emerald-500/50 text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"></span>
              <span>Live App: {displayLiveApp}</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" />
            </a>

            {/* Sponsor Project Button */}
            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto max-w-full flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border-2 border-pink-500/40 text-pink-300 font-bold text-xs sm:text-sm tracking-wide shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              title="Sponsor & Support Anshu Kashyap"
            >
              <Heart className="w-3.5 h-3.5 fill-current text-pink-400 flex-shrink-0" />
              <span>Sponsor</span>
            </a>

            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto max-w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#E8793A] via-[#F2925C] to-[#FFA873] text-[#1C1512] font-black text-xs sm:text-sm tracking-wide shadow-xl shadow-[#E8793A]/40 hover:shadow-[#E8793A]/70 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer border-2 border-white/30 whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-[#1C1512] flex-shrink-0" />
              <span className="font-black">{displayUrl}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#1C1512] flex-shrink-0" />
            </a>

            <button
              onClick={handleCopy}
              className="w-full sm:w-auto max-w-full flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm border border-white/15 hover:border-[#E8793A]/50 transition-all cursor-pointer shadow-md whitespace-nowrap"
              title="Copy Live App URL"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#7FBF8E] flex-shrink-0" />
                  <span className="text-[#7FBF8E]">Copied URL!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#B8ADA3] flex-shrink-0" />
                  <span>Copy App Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Bottom micro-bar */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row flex-wrap items-center justify-between text-[11px] text-[#B8ADA3] gap-2 min-w-0 max-w-full">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 min-w-0 max-w-full text-center sm:text-left">
            <span className="w-2 h-2 rounded-full bg-[#7FBF8E] animate-ping flex-shrink-0" />
            <span className="font-semibold text-[#F3EDE7] break-all sm:break-normal">Live App: https://anshu-kashyap-cmd.github.io/cursor-animator-studio/</span>
            <span className="hidden sm:inline">•</span>
            <span>Free to use • No sign-in required for local exports (Google Sign-In optional for Cloud Sync &amp; Gallery)</span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3">
            <a
              href={projectPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FFA873] font-bold underline transition-colors whitespace-nowrap"
            >
              Project Page &rarr;
            </a>
            <span className="text-white/20">•</span>
            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FFA873] font-bold underline transition-colors whitespace-nowrap"
            >
              More Projects: {displayUrl} &rarr;
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
