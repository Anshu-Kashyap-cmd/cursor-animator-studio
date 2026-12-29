export const CLOUDFLARE_AI_WORKER_URL = "https://cursorstudio.prompthink.workers.dev";
export const MAX_AI_PROMPT_LENGTH = 400;

export type CloudflareAIMode = "preset" | "support" | "gallery";

export function trimAiPrompt(prompt: string): string {
  return prompt.trim().slice(0, MAX_AI_PROMPT_LENGTH);
}

/**
 * Normalizes any thrown value (Error, DOMException, string abort reason, etc.)
 * into a clear user-facing error message.
 */
export function formatAiErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "string" && err.trim()) {
    if (/timeout|timed out|abort/i.test(err)) {
      return "Request timed out after 15 seconds. Please try again.";
    }
    return err.trim();
  }
  if (err instanceof Error) {
    if (err.name === "AbortError" || /timeout|timed out|aborted/i.test(err.message)) {
      return "Request timed out after 15 seconds. Please try again.";
    }
    if (err.message) return err.message;
  }
  return fallback;
}

/**
 * Calls the live Cloudflare Worker AI endpoint with `{ mode, prompt }`,
 * enforces a hard 15s timeout via AbortController + Promise.race so requests
 * never hang forever, and safely reads `data.response` (with fallbacks).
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
  let timeoutId: number | null = null;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = window.setTimeout(() => {
      const timeoutError = new Error(
        `Request timed out after ${Math.round(timeoutMs / 1000)} seconds. Please try again.`
      );
      timeoutError.name = "AbortError";
      controller?.abort(timeoutError);
      reject(timeoutError);
    }, timeoutMs);
  });

  const fetchPromise = (async () => {
    const res = await fetch(CLOUDFLARE_AI_WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, prompt: safePrompt }),
      signal: controller?.signal,
    });

    const bodyText = await res.text();
    let data: Record<string, any> | null = null;
    try {
      const parsed: unknown = JSON.parse(bodyText);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        data = parsed as Record<string, any>;
      } else {
        return parsed;
      }
    } catch {
      // Worker returned plain text or non-JSON error body
      if (!res.ok) {
        const snippet = bodyText.trim().slice(0, 140);
        throw new Error(
          snippet
            ? `Worker returned HTTP ${res.status}: ${snippet}`
            : `Worker returned HTTP ${res.status}.`
        );
      }
      return bodyText.trim() || "No response received.";
    }

    if (!res.ok) {
      const serverMsg =
        typeof data.error === "string"
          ? data.error
          : typeof data.message === "string"
          ? data.message
          : bodyText.trim().slice(0, 140);
      throw new Error(
        serverMsg
          ? `Worker returned HTTP ${res.status}: ${serverMsg}`
          : `Worker returned HTTP ${res.status}.`
      );
    }

    if (
      data.response === undefined &&
      data.choices?.[0]?.message?.content === undefined &&
      typeof data.error === "string" &&
      data.error.trim()
    ) {
      throw new Error(`AI backend error: ${data.error.trim()}`);
    }

    const reply =
      data?.response ??
      data?.choices?.[0]?.message?.content ??
      data?.error ??
      "No response received.";
    return reply;
  })();

  try {
    return await Promise.race([fetchPromise, timeoutPromise]);
  } finally {
    if (timeoutId !== null) window.clearTimeout(timeoutId);
  }
}

function tryParseJsonObject(candidate: string): Record<string, unknown> | null {
  const attempts = [
    candidate,
    // Normalize common LLM JSON quirks: smart quotes and trailing commas
    candidate
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/,\s*([}\]])/g, "$1"),
  ];

  for (const text of attempts) {
    try {
      const parsed: unknown = JSON.parse(text);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Try next variant
    }
  }
  return null;
}

/**
 * Finds the first balanced `{ ... }` JSON object block in a string, respecting
 * string literals and escaped quotes, avoiding greedy matches across extra prose.
 */
function findFirstBalancedJsonBlock(text: string): string | null {
  let start = -1;
  let depth = 0;
  let inString = false;
  let escapeNext = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escapeNext) {
        escapeNext = false;
      } else if (ch === "\\") {
        escapeNext = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}") {
      if (depth > 0) {
        depth--;
        if (depth === 0 && start !== -1) {
          return text.slice(start, i + 1);
        }
      }
    }
  }

  return null;
}

/**
 * Safely extracts a JSON object from raw Worker output (handles direct objects,
 * OpenAI/Cloudflare wrappers, markdown ```json fences, balanced `{ ... }` scanning,
 * and regex `rawText.match(/\{[\s\S]*\}/)` fallback). Includes a raw snippet and
 * retry hint on failure instead of crashing.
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
    const rawText = input.trim();
    const fenceMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    const cleaned = (fenceMatch ? fenceMatch[1] : rawText)
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    // 1. Direct parse on cleaned text
    const direct = tryParseJsonObject(cleaned);
    if (direct) return extractJsonFromAIResponse(direct);

    // 2. First balanced {...} block (handles prose before & after JSON)
    const balanced =
      findFirstBalancedJsonBlock(cleaned) || findFirstBalancedJsonBlock(rawText);
    if (balanced) {
      const parsedBalanced = tryParseJsonObject(balanced);
      if (parsedBalanced) return extractJsonFromAIResponse(parsedBalanced);
    }

    // 3. Regex match fallback: rawText.match(/\{[\s\S]*\}/)
    const regexMatch = cleaned.match(/\{[\s\S]*\}/) || rawText.match(/\{[\s\S]*\}/);
    if (regexMatch) {
      const parsedRegex = tryParseJsonObject(regexMatch[0]);
      if (parsedRegex) return extractJsonFromAIResponse(parsedRegex);
    }

    const snippet = rawText.replace(/\s+/g, " ").slice(0, 140);
    throw new Error(
      snippet
        ? `Could not parse preset JSON. AI replied: "${snippet}${rawText.length > 140 ? "..." : ""}". Please try again with a simpler prompt.`
        : "AI returned an empty response. Please try again."
    );
  }

  throw new Error(
    "AI response was not in the expected JSON format. Please try again."
  );
}

export function extractTextFromAIResponse(raw: unknown): string {
  if (typeof raw === "string") return raw.trim() || "No response received.";
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    const reply =
      obj.response ??
      (Array.isArray(obj.choices)
        ? (obj.choices[0] as Record<string, any> | undefined)?.message?.content
        : undefined) ??
      obj.error;
    if (typeof reply === "string" && reply.trim()) return reply.trim();
    if (reply !== undefined) return JSON.stringify(reply, null, 2);
    return "No response received.";
  }
  const str = String(raw ?? "").trim();
  return str || "No response received.";
}
