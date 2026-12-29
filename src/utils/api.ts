import {
  getProviderDefinition,
  type AiProviderId,
} from "../lib/aiProviders.ts";
import {
  isKeyPlaceholder,
  sendProviderRequest,
  type AiProviderRequest,
} from "../services/aiProviderClient.ts";

export { isKeyPlaceholder };

export interface AiRequestOptions extends AiProviderRequest {}

export const dispatchApiKeyError = (message: string, isWarning = false) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("api-key-error", {
      detail: { message, isWarning, timestamp: Date.now() },
    })
  );
};

async function sendServerConfiguredRequest(options: AiRequestOptions) {
  if (
    typeof window !== "undefined" &&
    window.location.hostname === "anshu-kashyap-cmd.github.io"
  ) {
    throw new Error(
      "No API key is saved for this browser. Open Settings → AI Provider & API Key, add your own key, and save it to use AI on GitHub Pages."
    );
  }

  const response = await fetch("/api/ai-guide", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: options.message,
      history: options.history,
      model: options.model,
    }),
  });
  const responseText = await response.text();
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(responseText);
    data = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    throw new Error(
      "The built-in AI service is unavailable here. Add your own provider API key in Settings."
    );
  }

  if (!response.ok) {
    const error = typeof data.error === "string" ? data.error : `HTTP ${response.status}`;
    throw new Error(error);
  }
  if (typeof data.text !== "string" || !data.text) {
    throw new Error("The AI service returned an empty response.");
  }
  return {
    text: data.text,
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}

export async function sendAiRequest(options: AiRequestOptions) {
  try {
    if (options.providerId === "cursor-studio-free") {
      return await sendProviderRequest({
        ...options,
        mode: options.mode ?? "support",
      });
    }

    if (!options.apiKey?.trim()) {
      return await sendServerConfiguredRequest(options);
    }

    return await sendProviderRequest({
      ...options,
      apiKey: options.apiKey.trim(),
    }, {
      includeSearchGrounding: options.providerId === "gemini",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The AI request failed.";
    dispatchApiKeyError(message);
    throw error;
  }
}

export async function testApiKey(
  options: Pick<AiRequestOptions, "providerId" | "apiKey" | "model" | "baseUrl" | "mode">
): Promise<{ valid: boolean; error?: string; text?: string }> {
  const isBuiltIn = options.providerId === "cursor-studio-free";

  if (!isBuiltIn && isKeyPlaceholder(options.apiKey)) {
    const error = "Enter a valid API key for the selected provider.";
    dispatchApiKeyError(error);
    return { valid: false, error };
  }
  if (!isBuiltIn && !options.model.trim()) {
    const error = "Choose or type a model ID supported by the selected provider.";
    dispatchApiKeyError(error);
    return { valid: false, error };
  }

  try {
    const result = await sendProviderRequest({
      ...options,
      mode: options.mode ?? "support",
      message: "Reply with OK.",
      history: [],
    });
    return { valid: true, text: result.text };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : `${getProviderDefinition(options.providerId as AiProviderId).name} connection failed.`;
    dispatchApiKeyError(message);
    return { valid: false, error: message };
  }
}
