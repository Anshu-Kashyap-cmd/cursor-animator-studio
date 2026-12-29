import { CLOUDFLARE_AI_WORKER_URL } from "./cloudflareWorkerAI.ts";

export const BUILTIN_AI_PROVIDER_ID = "cursor-studio-free";
export const BUILTIN_AI_MODEL = "@cf/mistral/mistral-7b-instruct-v0.2-lora";

export const AI_PROVIDERS = [
  {
    id: "cursor-studio-free",
    name: "Cursor Studio Free AI (Built-in)",
    api: "cloudflare-worker",
    baseUrl: CLOUDFLARE_AI_WORKER_URL,
    models: [BUILTIN_AI_MODEL],
    docsUrl: "",
    keyUrl: "",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    api: "gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    models: ["gemini-4-carbon", "gemini-4-neon", "gemini-helium"],
    docsUrl: "https://ai.google.dev/gemini-api/docs/models",
    keyUrl: "https://aistudio.google.com/apikey",
  },
  {
    id: "openai",
    name: "OpenAI",
    api: "openai-responses",
    baseUrl: "https://api.openai.com/v1",
    models: ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna"],
    docsUrl: "https://developers.openai.com/api/docs/models",
    keyUrl: "https://platform.openai.com/api-keys",
  },
  {
    id: "anthropic",
    name: "Anthropic Claude",
    api: "anthropic",
    baseUrl: "https://api.anthropic.com",
    models: ["claude-opus-5-6", "claude-sonnet-5-6", "claude-haiku-5-5", "claude-fable-5-2"],
    docsUrl: "https://platform.claude.com/docs/en/models/overview",
    keyUrl: "https://console.anthropic.com/settings/keys",
  },
  {
    id: "groq",
    name: "Groq",
    api: "chat-completions",
    baseUrl: "https://api.groq.com/openai/v1",
    models: [
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b",
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
    ],
    docsUrl: "https://console.groq.com/docs/models",
    keyUrl: "https://console.groq.com/keys",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    api: "chat-completions",
    baseUrl: "https://openrouter.ai/api/v1",
    models: [
      "openai/gpt-6-luna",
      "anthropic/claude-opus-5.5",
      "google/gemini-4-neon",
      "deepseek/deepseek-v4.1-flash",
    ],
    docsUrl: "https://openrouter.ai/models",
    keyUrl: "https://openrouter.ai/settings/keys",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    api: "chat-completions",
    baseUrl: "https://api.deepseek.com",
    models: ["deepseek-flash", "deepseek-v4-pro"],
    docsUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    keyUrl: "https://platform.deepseek.com/api_keys",
  },
  {
    id: "mistral",
    name: "Mistral AI",
    api: "chat-completions",
    baseUrl: "https://api.mistral.ai/v1",
    models: ["mistral-large-latest", "mistral-small-latest"],
    docsUrl: "https://docs.mistral.ai/models/",
    keyUrl: "https://console.mistral.ai/api-keys",
  },
  {
    id: "xai",
    name: "xAI Grok",
    api: "chat-completions",
    baseUrl: "https://api.x.ai/v1",
    models: ["grok-4.7", "grok-4.6", "grok-4.5"],
    docsUrl: "https://docs.x.ai/developers/models",
    keyUrl: "https://console.x.ai/",
  },
  {
    id: "custom",
    name: "Other OpenAI-compatible API",
    api: "chat-completions",
    baseUrl: "",
    models: [],
    docsUrl: "",
    keyUrl: "",
  },
] as const;

export type AiProviderId = (typeof AI_PROVIDERS)[number]["id"];
export type AiProviderApi = (typeof AI_PROVIDERS)[number]["api"];

export interface AiProviderProfile {
  apiKey: string;
  model: string;
  baseUrl: string;
}

export type AiProviderProfiles = Record<AiProviderId, AiProviderProfile>;

export interface AiProviderSettings {
  activeProvider: AiProviderId;
  profiles: AiProviderProfiles;
}

export const AI_PROVIDER_SETTINGS_KEY = "cursor_animator_ai_provider_settings";
const LEGACY_GEMINI_KEY = "custom_gemini_api_key";
const LEGACY_GEMINI_MODEL = "custom_gemini_model";

export function getProviderDefinition(providerId: AiProviderId) {
  return AI_PROVIDERS.find((provider) => provider.id === providerId) ?? AI_PROVIDERS[0];
}

export function createDefaultProviderProfile(providerId: AiProviderId): AiProviderProfile {
  const provider = getProviderDefinition(providerId);
  return {
    apiKey: "",
    model: provider.models[0] ?? "",
    baseUrl: provider.baseUrl,
  };
}

function isProviderId(value: unknown): value is AiProviderId {
  return typeof value === "string" && AI_PROVIDERS.some((provider) => provider.id === value);
}

export function getAiProviderSettings(): AiProviderSettings {
  const profiles = Object.fromEntries(
    AI_PROVIDERS.map(({ id }) => [id, createDefaultProviderProfile(id)])
  ) as AiProviderProfiles;

  if (typeof localStorage === "undefined") {
    return { activeProvider: BUILTIN_AI_PROVIDER_ID, profiles };
  }

  try {
    const stored = localStorage.getItem(AI_PROVIDER_SETTINGS_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (parsed && typeof parsed === "object") {
        const saved = parsed as {
          activeProvider?: unknown;
          profiles?: Record<string, unknown>;
        };
        if (saved.profiles && typeof saved.profiles === "object") {
          for (const { id } of AI_PROVIDERS) {
            const profile = saved.profiles[id];
            if (!profile || typeof profile !== "object") continue;
            const candidate = profile as Record<string, unknown>;
            profiles[id] = {
              apiKey: typeof candidate.apiKey === "string" ? candidate.apiKey : "",
              model:
                typeof candidate.model === "string"
                  ? candidate.model
                  : profiles[id].model,
              baseUrl:
                typeof candidate.baseUrl === "string"
                  ? candidate.baseUrl
                  : profiles[id].baseUrl,
            };
          }
        }
        return {
          activeProvider: isProviderId(saved.activeProvider)
            ? saved.activeProvider
            : BUILTIN_AI_PROVIDER_ID,
          profiles,
        };
      }
    }

    const legacyKey = localStorage.getItem(LEGACY_GEMINI_KEY) ?? "";
    if (legacyKey) {
      profiles.gemini = {
        ...profiles.gemini,
        apiKey: legacyKey,
        model: localStorage.getItem(LEGACY_GEMINI_MODEL) || profiles.gemini.model,
      };
    }
  } catch (error) {
    console.warn("Could not read saved AI provider settings:", error);
  }

  return { activeProvider: BUILTIN_AI_PROVIDER_ID, profiles };
}

export function saveAiProviderSettings(settings: AiProviderSettings): void {
  try {
    localStorage.setItem(AI_PROVIDER_SETTINGS_KEY, JSON.stringify(settings));
    localStorage.removeItem(LEGACY_GEMINI_KEY);
    localStorage.removeItem(LEGACY_GEMINI_MODEL);
  } catch (error) {
    console.error("Could not save AI provider settings:", error);
    throw new Error("Could not save the API settings in this browser. Check storage permissions.");
  }
}
