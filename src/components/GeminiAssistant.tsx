import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  Sparkles, 
  ExternalLink, 
  RefreshCw,
  Settings,
} from "lucide-react";
import { GlassPanel } from "./GlassPanel.tsx";
import { AIProviderSettings } from "./AIProviderSettings.tsx";
import {
  getAiProviderSettings,
  getProviderDefinition,
} from "../lib/aiProviders.ts";
import { sendAiRequest } from "../utils/api.ts";

interface Message {
  role: "user" | "model";
  text: string;
  sources?: Array<{ title: string; uri: string }>;
}

export const GeminiAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Hello! I am your Cursor Animator Studio AI Guide. I can help with cursor formats, Windows installation, animation ideas, and troubleshooting. Choose a provider and model in settings to get started.",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [showSettings, setShowSettings] = useState(false);
  const [providerSettings, setProviderSettings] = useState(getAiProviderSettings);
  const activeProvider = providerSettings.activeProvider;
  const activeProfile = providerSettings.profiles[activeProvider];
  const providerName = getProviderDefinition(activeProvider).name;
  const selectedModel = activeProfile.model || "Choose a model";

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
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue;
    setInputValue("");
    setIsLoading(true);

    const updatedMessages = [...messages, { role: "user" as const, text: userText }];
    setMessages(updatedMessages);

    try {
      // Build a conversation history of last 5 turns
      const history = updatedMessages
        .slice(-6, -1) // Exclude the newly added user message itself from history
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const data = await sendAiRequest({
        message: userText,
        history,
        model: selectedModel,
        providerId: activeProvider,
        apiKey: activeProfile.apiKey,
        baseUrl: activeProfile.baseUrl,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: data.text,
          sources: data.sources,
        },
      ]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: err.message || "I encountered an issue connecting. Please check if your custom API Key is valid and active, or try another model fallback!",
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
          <span className="text-xs font-bold tracking-wider uppercase">AI Assistant & Search Grounding</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#E8793A]/10 text-[#E8793A]">
            {providerName} · {selectedModel}
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1 rounded-md hover:bg-white/10 text-[#B8ADA3] hover:text-white transition-all cursor-pointer ${showSettings ? "bg-white/10 text-white" : ""}`}
            title="AI Settings & API Key"
          >
            <Settings className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="max-h-[70vh] overflow-y-auto border-b border-white/5 bg-black/50 p-4">
          <AIProviderSettings compact onSaved={() => setProviderSettings(getAiProviderSettings())} />
        </div>
      )}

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
                <div className="whitespace-pre-wrap">{m.text}</div>

                {/* Grounded Web search links */}
                {!isUser && m.sources && m.sources.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-white/10 space-y-1">
                    <p className="text-[9px] font-bold text-[#E8793A] tracking-wider uppercase">Sources:</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {m.sources.map((s, sIdx) => (
                        <a
                          key={sIdx}
                          href={s.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-black/40 hover:bg-black/60 text-[9px] text-[#B8ADA3] hover:text-white transition-all font-mono"
                        >
                          <span className="truncate max-w-[120px]">{s.title}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex items-center space-x-2 mr-auto bg-white/[0.02] border border-white/5 p-3 rounded-xl rounded-bl-none">
            <RefreshCw className="w-3.5 h-3.5 text-[#E8793A] animate-spin" />
            <span className="text-[10px] text-[#B8ADA3] font-medium animate-pulse">
              {`Processing with ${providerName}...`}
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
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask about cursor installation, troubleshooting..."
          className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-[#F3EDE7] focus:border-[#E8793A] focus:outline-none"
          disabled={isLoading}
        />
        <button
          type="submit"
          className="p-2 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] font-semibold transition-all disabled:opacity-50 cursor-pointer"
          disabled={isLoading || !inputValue.trim()}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </GlassPanel>
  );
};
