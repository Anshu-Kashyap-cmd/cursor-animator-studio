import React, { useState } from "react";
import {
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  AI_PROVIDERS,
  BUILTIN_AI_MODEL,
  BUILTIN_AI_PROVIDER_ID,
  createDefaultProviderProfile,
  getAiProviderSettings,
  getProviderDefinition,
  saveAiProviderSettings,
  type AiProviderId,
  type AiProviderProfiles,
} from "../lib/aiProviders.ts";
import { testApiKey } from "../utils/api.ts";

interface AIProviderSettingsProps {
  compact?: boolean;
  onSaved?: () => void;
}

export const AIProviderSettings: React.FC<AIProviderSettingsProps> = ({
  compact = false,
  onSaved,
}) => {
  const initialSettings = getAiProviderSettings();
  const [activeProvider, setActiveProvider] = useState<AiProviderId>(
    initialSettings.activeProvider
  );
  const [profiles, setProfiles] = useState<AiProviderProfiles>(initialSettings.profiles);
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [saveMessage, setSaveMessage] = useState("");

  const provider = getProviderDefinition(activeProvider);
  const profile = profiles[activeProvider] ?? createDefaultProviderProfile(activeProvider);
  const isBuiltIn = activeProvider === BUILTIN_AI_PROVIDER_ID;

  const updateProfile = (field: "apiKey" | "model" | "baseUrl", value: string) => {
    setProfiles((current) => ({
      ...current,
      [activeProvider]: { ...profile, [field]: value },
    }));
    setTestResult(null);
    setSaveMessage("");
  };

  const handleSave = () => {
    try {
      saveAiProviderSettings({ activeProvider, profiles });
      setSaveMessage("Saved on this device.");
      window.dispatchEvent(new CustomEvent("ai-provider-settings-changed"));
      onSaved?.();
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : "Could not save these settings.");
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const result = await testApiKey({
        providerId: activeProvider,
        apiKey: profile.apiKey,
        model: isBuiltIn ? BUILTIN_AI_MODEL : profile.model,
        baseUrl: profile.baseUrl,
        mode: "support",
      });
      setTestResult({
        ok: result.valid,
        message: result.valid
          ? `Connection succeeded (${result.text || "test response received"}).`
          : result.error || "The provider rejected the request.",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleRemoveKey = () => {
    setProfiles((current) => ({
      ...current,
      [activeProvider]: { ...profile, apiKey: "" },
    }));
    setTestResult(null);
    setSaveMessage("Key removed from the form. Save to remove the stored key from this device.");
  };

  const modelListId = `ai-models-${activeProvider}`;

  return (
    <section className={`space-y-4 ${compact ? "" : "rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6"}`}>
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E8793A]/30 bg-[#E8793A]/10 text-[#E8793A]">
          <KeyRound className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-[#F3EDE7]">AI Provider & API Key</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-[#B8ADA3]">
            Pick a provider, choose a suggested model or enter any model ID it supports.
          </p>
        </div>
        {provider.docsUrl && (
          <a
            href={provider.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-[#FFA873] hover:underline"
          >
            Models <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-[10px] font-bold uppercase tracking-wide text-[#B8ADA3]">
          Provider
          <select
            value={activeProvider}
            onChange={(event) => {
              setActiveProvider(event.target.value as AiProviderId);
              setTestResult(null);
              setSaveMessage("");
            }}
            className="w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-xs normal-case tracking-normal text-[#F3EDE7] outline-none focus:border-[#E8793A]"
          >
            {AI_PROVIDERS.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-[10px] font-bold uppercase tracking-wide text-[#B8ADA3]">
          Model ID
          <input
            type="text"
            list={isBuiltIn ? undefined : modelListId}
            value={isBuiltIn ? BUILTIN_AI_MODEL : profile.model}
            readOnly={isBuiltIn}
            onChange={(event) => {
              if (!isBuiltIn) updateProfile("model", event.target.value);
            }}
            placeholder="Choose a suggestion or type a model ID"
            autoComplete="off"
            className={`w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-xs normal-case tracking-normal text-[#F3EDE7] outline-none ${
              isBuiltIn
                ? "cursor-default font-mono text-[#E8C9AE] opacity-90"
                : "focus:border-[#E8793A]"
            }`}
          />
          {!isBuiltIn && (
            <datalist id={modelListId}>
              {provider.models.map((model) => <option key={model} value={model} />)}
            </datalist>
          )}
        </label>
      </div>

      {activeProvider === "custom" && (
        <label className="block space-y-1.5 text-[10px] font-bold uppercase tracking-wide text-[#B8ADA3]">
          OpenAI-compatible API base URL
          <input
            type="url"
            value={profile.baseUrl}
            onChange={(event) => updateProfile("baseUrl", event.target.value)}
            placeholder="https://api.example.com/v1"
            autoComplete="url"
            className="w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-xs font-normal normal-case tracking-normal text-[#F3EDE7] outline-none focus:border-[#E8793A]"
          />
          <span className="block font-normal normal-case tracking-normal text-[#B8ADA3]">
            Use a trusted HTTPS endpoint that implements <code>/chat/completions</code>.
          </span>
        </label>
      )}

      {isBuiltIn ? (
        <div className="rounded-lg border border-[#E8793A]/25 bg-[#E8793A]/10 p-3 text-[11px] leading-relaxed text-[#FFD8B8]">
          Uses the built-in Cloudflare Workers AI backend — no API key required.
        </div>
      ) : (
        <>
          <label className="block space-y-1.5 text-[10px] font-bold uppercase tracking-wide text-[#B8ADA3]">
            {provider.name} API key
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={profile.apiKey}
                onChange={(event) => updateProfile("apiKey", event.target.value)}
                placeholder={provider.keyUrl ? "Paste your provider API key" : "Paste the key for this endpoint"}
                autoComplete="new-password"
                autoCapitalize="off"
                spellCheck={false}
                className="w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 pr-10 text-xs font-mono normal-case tracking-normal text-[#F3EDE7] outline-none focus:border-[#E8793A]"
              />
              <button
                type="button"
                onClick={() => setShowKey((visible) => !visible)}
                aria-label={showKey ? "Hide API key" : "Show API key"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {provider.keyUrl && (
              <a
                href={provider.keyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold normal-case tracking-normal text-[#FFA873] hover:underline"
              >
                Get a key from {provider.name} <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </label>

          <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-[10px] leading-relaxed text-amber-100/80">
            Your key is stored in this browser&apos;s local storage and sent directly to the selected
            provider over HTTPS when you test or use the assistant. It is not sent to this app&apos;s
            backend. Only enter keys you trust; a custom endpoint receives the key you provide.
          </div>
        </>
      )}

      {testResult && (
        <p
          role="status"
          className={`rounded-lg border p-2.5 text-[11px] ${
            testResult.ok
              ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-300"
              : "border-red-400/20 bg-red-400/5 text-red-300"
          }`}
        >
          {testResult.ok ? <ShieldCheck className="mr-1 inline h-3.5 w-3.5" /> : null}
          {testResult.message}
        </p>
      )}
      {saveMessage && (
        <p role="status" className="text-[10px] text-[#B8ADA3]">{saveMessage}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8793A] px-3 py-2 text-[11px] font-bold text-[#1C1512] hover:bg-[#F2925C]"
        >
          <Save className="h-3.5 w-3.5" /> {isBuiltIn ? "Save provider" : "Save provider & key"}
        </button>
        <button
          type="button"
          onClick={handleTest}
          disabled={isTesting || (!isBuiltIn && (!profile.apiKey.trim() || !profile.model.trim()))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-semibold text-[#F3EDE7] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isTesting ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
          {isTesting ? "Testing..." : "Test connection"}
        </button>
        {!isBuiltIn && profile.apiKey && (
          <button
            type="button"
            onClick={handleRemoveKey}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/15 px-3 py-2 text-[11px] font-semibold text-red-300 hover:bg-red-400/10"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove key
          </button>
        )}
      </div>
    </section>
  );
};
