import {
  getProviderDefinition,
  type AiProviderId,
} from "../lib/aiProviders.ts";
import {
  callCloudflareAI,
  extractTextFromAIResponse,
  type CloudflareAIMode,
} from "../lib/cloudflareWorkerAI.ts";

export interface AiProviderRequest {
  providerId: AiProviderId;
  apiKey: string;
  model: string;
  baseUrl?: string;
  message: string;
  history: { role: "user" | "model"; text: string }[];
  mode?: CloudflareAIMode;
}

export interface AiProviderResponse {
  text: string;
  sources: Array<{ title: string; uri: string }>;
}

const SYSTEM_INSTRUCTION =
  "You are the Cursor Animator Studio AI Guide. Help users design mouse cursors, explain .cur and .ani formats, and provide clear, concise steps for installing custom Windows pointers. Be friendly and practical.";

export function isKeyPlaceholder(key?: unknown): boolean {
  if (typeof key !== "string") return true;
  const normalized = key.trim().toUpperCase();
  return (
    normalized.length < 15 ||
    ["NULL", "UNDEFINED"].includes(normalized) ||
    ["YOUR_", "MY_", "PLACEHOLDER", "DUMMY", "API_KEY"].some((part) =>
      normalized.includes(part)
    )
  );
}

function getMessages(request: AiProviderRequest) {
  return [
    ...request.history.map((turn) => ({
      role: turn.role === "user" ? "user" : "assistant",
      content: turn.text,
    })),
    { role: "user", content: request.message },
  ];
}

function getBaseUrl(providerId: AiProviderId, customBaseUrl?: string): string {
  const provider = getProviderDefinition(providerId);
  if (providerId !== "custom") return provider.baseUrl;

  const rawUrl = customBaseUrl?.trim();
  if (!rawUrl) {
    throw new Error("Enter the base URL for your OpenAI-compatible API.");
  }

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("The API base URL is not valid. Enter a full URL such as https://api.example.com/v1.");
  }

  const isLocalHttp =
    url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !isLocalHttp) {
    throw new Error("Use an HTTPS API base URL. HTTP is allowed only for localhost development.");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("Do not put credentials, query parameters, or fragments in the API base URL.");
  }

  return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
}

async function readResponse(response: Response): Promise<Record<string, unknown>> {
  const bodyText = await response.text();
  try {
    const parsed: unknown = JSON.parse(bodyText);
    if (parsed && typeof parsed === "object") return parsed as Record<string, unknown>;
  } catch {
    // Non-JSON responses are reported below with their HTTP status.
  }
  return { message: bodyText };
}

function getErrorMessage(body: Record<string, unknown>): string {
  const error = body.error;
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") return message;
  }
  return typeof body.message === "string" ? body.message : "The provider returned an unknown error.";
}

function extractChatCompletionText(body: Record<string, unknown>): string {
  const choices = body.choices;
  if (!Array.isArray(choices) || !choices[0] || typeof choices[0] !== "object") return "";
  const message = (choices[0] as Record<string, unknown>).message;
  if (!message || typeof message !== "object") return "";
  const content = (message as Record<string, unknown>).content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) =>
        part && typeof part === "object" && "text" in part
          ? (part as { text?: unknown }).text
          : ""
      )
      .filter((part): part is string => typeof part === "string")
      .join("")
      .trim();
  }
  return "";
}

async function sendGeminiRequest(
  request: AiProviderRequest,
  includeSearchGrounding: boolean
): Promise<AiProviderResponse> {
  const contents = [
    ...request.history.map((turn) => ({
      role: turn.role === "user" ? "user" : "model",
      parts: [{ text: turn.text }],
    })),
    { role: "user", parts: [{ text: request.message }] },
  ];
  const response = await fetch(
    `${getBaseUrl("gemini")}/models/${encodeURIComponent(request.model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": request.apiKey.trim(),
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
        ...(includeSearchGrounding ? { tools: [{ googleSearch: {} }] } : {}),
      }),
    }
  );
  const body = await readResponse(response);
  if (!response.ok) {
    throw new Error(`Google Gemini API error (${response.status}): ${getErrorMessage(body)}`);
  }

  const candidates = body.candidates;
  const firstCandidate =
    Array.isArray(candidates) && candidates[0] && typeof candidates[0] === "object"
      ? (candidates[0] as Record<string, unknown>)
      : undefined;
  const content = firstCandidate?.content;
  const parts =
    content && typeof content === "object" && "parts" in content
      ? (content as { parts?: unknown }).parts
      : undefined;
  const text = Array.isArray(parts)
    ? parts
        .map((part) =>
          part && typeof part === "object" && "text" in part
            ? (part as { text?: unknown }).text
            : ""
        )
        .filter((part): part is string => typeof part === "string")
        .join("")
        .trim()
    : "";
  const metadata = firstCandidate?.groundingMetadata;
  const chunks =
    metadata && typeof metadata === "object" && "groundingChunks" in metadata
      ? (metadata as { groundingChunks?: unknown }).groundingChunks
      : undefined;
  const sources = Array.isArray(chunks)
    ? chunks
        .map((chunk) => {
          if (!chunk || typeof chunk !== "object" || !("web" in chunk)) return null;
          const web = (chunk as { web?: unknown }).web;
          if (!web || typeof web !== "object") return null;
          const item = web as { title?: unknown; uri?: unknown };
          return typeof item.uri === "string"
            ? { title: typeof item.title === "string" ? item.title : "Search result", uri: item.uri }
            : null;
        })
        .filter((source): source is { title: string; uri: string } => source !== null)
    : [];
  if (!text) throw new Error("Google Gemini returned an empty response.");
  return { text, sources };
}

async function sendOpenAiResponseRequest(request: AiProviderRequest): Promise<AiProviderResponse> {
  const response = await fetch(`${getBaseUrl("openai")}/responses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${request.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: request.model,
      instructions: SYSTEM_INSTRUCTION,
      input: getMessages(request).map((item) => ({
        role: item.role,
        content: [{ type: "input_text", text: item.content }],
      })),
      max_output_tokens: 1024,
    }),
  });
  const body = await readResponse(response);
  if (!response.ok) {
    throw new Error(`OpenAI API error (${response.status}): ${getErrorMessage(body)}`);
  }
  const outputText =
    typeof body.output_text === "string"
      ? body.output_text.trim()
      : Array.isArray(body.output)
        ? body.output
            .flatMap((item) =>
              item && typeof item === "object" && "content" in item &&
              Array.isArray((item as { content?: unknown }).content)
                ? (item as { content: unknown[] }).content
                : []
            )
            .map((item) =>
              item && typeof item === "object" && "text" in item
                ? (item as { text?: unknown }).text
                : ""
            )
            .filter((part): part is string => typeof part === "string")
            .join("")
            .trim()
        : "";
  if (!outputText) throw new Error("OpenAI returned an empty response.");
  return { text: outputText, sources: [] };
}

async function sendAnthropicRequest(request: AiProviderRequest): Promise<AiProviderResponse> {
  const response = await fetch(`${getBaseUrl("anthropic")}/v1/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": request.apiKey.trim(),
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: request.model,
      max_tokens: 1024,
      system: SYSTEM_INSTRUCTION,
      messages: getMessages(request),
    }),
  });
  const body = await readResponse(response);
  if (!response.ok) {
    throw new Error(`Anthropic API error (${response.status}): ${getErrorMessage(body)}`);
  }
  const content = body.content;
  const text = Array.isArray(content)
    ? content
        .map((item) =>
          item && typeof item === "object" && "text" in item
            ? (item as { text?: unknown }).text
            : ""
        )
        .filter((part): part is string => typeof part === "string")
        .join("")
        .trim()
    : "";
  if (!text) throw new Error("Anthropic returned an empty response.");
  return { text, sources: [] };
}

async function sendChatCompletionRequest(
  request: AiProviderRequest
): Promise<AiProviderResponse> {
  const baseUrl = getBaseUrl(request.providerId, request.baseUrl);
  const provider = getProviderDefinition(request.providerId);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${request.apiKey.trim()}`,
  };
  if (request.providerId === "openrouter" && typeof window !== "undefined") {
    headers["HTTP-Referer"] = window.location.origin;
    headers["X-Title"] = "Cursor Animator Studio";
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: request.model,
      messages: [
        { role: "system", content: SYSTEM_INSTRUCTION },
        ...getMessages(request),
      ],
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });
  const body = await readResponse(response);
  if (!response.ok) {
    throw new Error(`${provider.name} API error (${response.status}): ${getErrorMessage(body)}`);
  }
  const text = extractChatCompletionText(body);
  if (!text) throw new Error(`${provider.name} returned an empty response.`);
  return { text, sources: [] };
}

export async function sendProviderRequest(
  request: AiProviderRequest,
  options: { includeSearchGrounding?: boolean } = {}
): Promise<AiProviderResponse> {
  const provider = getProviderDefinition(request.providerId);
  if (provider.api === "cloudflare-worker") {
    const raw = await callCloudflareAI(request.mode ?? "support", request.message, 15000);
    const text = extractTextFromAIResponse(raw);
    if (!text) throw new Error("Cursor Studio Free AI returned an empty response.");
    return { text, sources: [] };
  }

  if (isKeyPlaceholder(request.apiKey)) {
    throw new Error("Add a valid API key for the selected provider in Settings first.");
  }
  if (!request.model.trim()) {
    throw new Error("Choose or enter a model ID supported by the selected provider.");
  }

  if (provider.api === "gemini") {
    return sendGeminiRequest(request, options.includeSearchGrounding === true);
  }
  if (provider.api === "openai-responses") {
    return sendOpenAiResponseRequest(request);
  }
  if (provider.api === "anthropic") {
    return sendAnthropicRequest(request);
  }
  return sendChatCompletionRequest(request);
}
