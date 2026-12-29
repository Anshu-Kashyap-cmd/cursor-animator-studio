import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, RefreshCw } from "lucide-react";
import { GlassPanel } from "./GlassPanel.tsx";
import {
  BUILTIN_AI_PROVIDER_ID,
  getAiProviderSettings,
  getProviderDefinition,
} from "../lib/aiProviders.ts";
import {
  MAX_AI_PROMPT_LENGTH,
  trimAiPrompt,
} from "../lib/cloudflareWorkerAI.ts";
import { sendAiRequest } from "../utils/api.ts";

interface Message {
  role: "user" | "model";
  text: string;
}

export const GeminiAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Hello! I am your Cursor Animator Studio AI Guide. Ask me about .ANI/.CUR cursor formats, Windows 11 installation, animation settings, or troubleshooting — no API key required.",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [providerSettings, setProviderSettings] = useState(getAiProviderSettings);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeProvider = providerSettings.activeProvider;
  const activeProfile = providerSettings.profiles[activeProvider];
  const isBuiltIn = activeProvider === BUILTIN_AI_PROVIDER_ID;
  const badgeText = isBuiltIn
    ? "Free AI · No Key Required"
    : getProviderDefinition(activeProvider).name;

  useEffect(() => {
    const reloadSettings = () => setProviderSettings(getAiProviderSettings());
    window.addEventListener("ai-provider-settings-changed", reloadSettings);
    window.addEventListener("storage", reloadSettings);
    return () => {
      window.removeEventListener("ai-provider-settings-changed", reloadSettings);
      window.removeEventListener("storage", reloadSettings);
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const userQuestion = trimAiPrompt(inputValue);
    if (!userQuestion || isLoading) return;

    setInputValue("");
    setIsLoading(true);
    const updatedMessages = [...messages, { role: "user" as const, text: userQuestion }];
    setMessages(updatedMessages);

    try {
      const history = updatedMessages.slice(-6, -1).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const data = await sendAiRequest({
        providerId: activeProvider,
        apiKey: activeProfile.apiKey,
        model: activeProfile.model,
        baseUrl: activeProfile.baseUrl,
        message: userQuestion,
        history,
        mode: "support",
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: data.text || "I couldn't generate an answer for that question. Please try rephrasing.",
        },
      ]);
    } catch (err) {
      const errorText =
        err instanceof Error && err.name === "AbortError"
          ? "Request timed out. Please try again in a moment."
          : err instanceof Error
          ? `Could not reach the AI Guide right now (${err.message}).`
          : "Could not reach the AI Guide right now. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: errorText,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GlassPanel className="flex flex-col h-[400px] border border-white/10" intensity="medium">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white/[0.02] border-b border-white/5">
        <div className="flex items-center space-x-2 text-[#F3EDE7]">
          <Sparkles className="w-4 h-4 text-[#E8793A] animate-pulse" />
          <span className="text-xs font-bold tracking-wider uppercase">AI Guide & Support</span>
        </div>
        <div className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#E8793A]/10 text-[#E8793A]">
          {badgeText}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent">
        {messages.map((m, idx) => {
          const isUser = m.role === "user";
          return (
            <div
              key={idx}
              className={`flex flex-col max-w-[85%] ${
                isUser ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              <div
                className={`p-3 rounded-xl text-xs leading-relaxed ${
                  isUser
                    ? "bg-[#E8793A] text-[#1C1512] font-semibold rounded-br-none"
                    : "bg-white/[0.04] text-[#F3EDE7] border border-white/5 rounded-bl-none"
                }`}
              >
                <div className="whitespace-pre-wrap break-words">{m.text}</div>
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex items-center space-x-2 mr-auto bg-white/[0.02] border border-white/5 p-3 rounded-xl rounded-bl-none">
            <RefreshCw className="w-3.5 h-3.5 text-[#E8793A] animate-spin" />
            <span className="text-[10px] text-[#B8ADA3] font-medium animate-pulse">
              Thinking...
            </span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input form */}
      <form onSubmit={handleSendMessage} className="p-3 bg-white/[0.01] border-t border-white/5 flex items-center gap-2">
        <input
          type="text"
          value={inputValue}
          maxLength={MAX_AI_PROMPT_LENGTH}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask about cursor installation, troubleshooting..."
          className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-[#F3EDE7] focus:border-[#E8793A] focus:outline-none"
          disabled={isLoading}
        />
        <button
          type="submit"
          aria-label="Send question"
          className="p-2 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] font-semibold transition-all disabled:opacity-50 cursor-pointer"
          disabled={isLoading || !inputValue.trim()}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </GlassPanel>
  );
};
