export const CLOUDFLARE_AI_WORKER_URL = "https://cursorstudio.prompthink.workers.dev";
export const MAX_AI_PROMPT_LENGTH = 400;

export type CloudflareAIMode = "preset" | "support" | "gallery";

export function trimAiPrompt(prompt: string): string {
  return prompt.trim().slice(0, MAX_AI_PROMPT_LENGTH);
}

/**
 * Calls the live Cloudflare Worker AI endpoint with `{ mode, prompt }`
 * and returns the unwrapped `data.response` (falling back to
 * `data.choices?.[0]?.message?.content ?? data`).
 */
export async function callCloudflareAI(
  mode: CloudflareAIMode,
  prompt: string,
  timeoutMs = 15000
): Promise<unknown> {
  const safePrompt = trimAiPrompt(prompt);
  if (!safePrompt) {
    throw new Error("Please enter a prompt before asking AI.");
  }

  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller
    ? window.setTimeout(() => controller.abort("Request timed out"), timeoutMs)
    : null;

  try {
    const res = await fetch(CLOUDFLARE_AI_WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, prompt: safePrompt }),
      signal: controller?.signal,
    });

    if (!res.ok) {
      throw new Error(`Worker returned status ${res.status}.`);
    }

    const data = (await res.json()) as Record<string, any>;
    return data?.response ?? data?.choices?.[0]?.message?.content ?? data;
  } finally {
    if (timeoutId !== null) window.clearTimeout(timeoutId);
  }
}

/**
 * Safely extracts a JSON object from raw Worker output (handles direct objects,
 * OpenAI/Cloudflare wrappers, markdown ```json fences, and surrounding text).
 */
export function extractJsonFromAIResponse(input: unknown): Record<string, unknown> {
  if (input && typeof input === "object" && !Array.isArray(input)) {
    const obj = input as Record<string, unknown>;

    if (
      "speed" in obj ||
      "effect" in obj ||
      "color" in obj ||
      "title" in obj ||
      "tags" in obj ||
      "description" in obj
    ) {
      return obj;
    }

    const choices = obj.choices;
    if (Array.isArray(choices) && choices.length > 0) {
      const first = choices[0] as Record<string, unknown> | undefined;
      const msg = first?.message as Record<string, unknown> | undefined;
      if (msg?.content !== undefined) {
        return extractJsonFromAIResponse(msg.content);
      }
      if (first?.text !== undefined) {
        return extractJsonFromAIResponse(first.text);
      }
    }

    const result = obj.result as Record<string, unknown> | undefined;
    if (result?.response !== undefined) {
      return extractJsonFromAIResponse(result.response);
    }
    if (obj.response !== undefined) {
      return extractJsonFromAIResponse(obj.response);
    }
  }

  if (typeof input === "string") {
    const trimmed = input.trim();
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    const cleaned = (fenceMatch ? fenceMatch[1] : trimmed)
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return extractJsonFromAIResponse(parsed);
      }
    } catch {
      // Fall through to embedded {...} block extraction
    }

    const match = cleaned.match(/\{[\s\S]*\}/) || trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return extractJsonFromAIResponse(parsed);
      }
    }
  }

  throw new Error("AI response did not contain valid JSON fields.");
}

export function extractTextFromAIResponse(raw: unknown): string {
  if (typeof raw === "string") return raw.trim();
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (typeof obj.response === "string") return obj.response.trim();
    const choices = obj.choices;
    if (Array.isArray(choices) && choices.length > 0) {
      const first = choices[0] as Record<string, unknown> | undefined;
      const msg = first?.message as Record<string, unknown> | undefined;
      if (typeof msg?.content === "string") return msg.content.trim();
      if (typeof first?.text === "string") return first.text.trim();
    }
    return JSON.stringify(raw, null, 2);
  }
  return String(raw ?? "").trim();
}
