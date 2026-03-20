import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Bot } from "lucide-react";
import { type ChatMessage as ChatMessageType, tryFAQ, streamAIResponse, createMessage } from "@/lib/chatEngine";
import ChatMessageComponent from "@/components/ChatMessage";
import WelcomeScreen from "@/components/WelcomeScreen";
import { toast } from "sonner";

interface ChatInterfaceProps {
  messages: ChatMessageType[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessageType[]>>;
  pendingPrompt: string | null;
  clearPendingPrompt: () => void;
}

const TypingIndicator = () => (
  <div className="flex items-start gap-3 animate-slide-up">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
      <Bot size={16} className="text-primary" />
    </div>
    <div className="rounded-2xl rounded-tl-md bg-bot-bubble px-4 py-3">
      <div className="flex gap-1.5">
        <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground/50" />
        <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground/50" />
        <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground/50" />
      </div>
    </div>
  </div>
);

const ChatInterface = ({ messages, setMessages, pendingPrompt, clearPendingPrompt }: ChatInterfaceProps) => {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(scrollToBottom, [messages, isTyping, scrollToBottom]);

  const streamResponse = useCallback(
    (history: { role: string; content: string }[]) => {
      const botMsgId = crypto.randomUUID();
      let accumulated = "";

      setMessages((prev) => [
        ...prev,
        { id: botMsgId, role: "bot", content: "", timestamp: new Date(), source: "gemini" as const },
      ]);

      streamAIResponse(
        history,
        (delta) => {
          accumulated += delta;
          const current = accumulated;
          setMessages((prev) =>
            prev.map((m) => (m.id === botMsgId ? { ...m, content: current } : m))
          );
        },
        () => setIsTyping(false),
        (error) => {
          toast.error(error);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsgId
                ? { ...m, content: "I'm sorry, I couldn't process your request right now. Please try again." }
                : m
            )
          );
          setIsTyping(false);
        }
      );
    },
    [setMessages]
  );

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim() || isTyping) return;
      const userMsg = createMessage("user", text.trim());
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsTyping(true);

      const faqAnswer = tryFAQ(text);
      if (faqAnswer) {
        const delay = 600 + Math.random() * 800;
        setTimeout(() => {
          setMessages((prev) => [...prev, createMessage("bot", faqAnswer, "faq")]);
          setIsTyping(false);
        }, delay);
        return;
      }

      const history = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user" as const, content: text.trim() },
      ];

      streamResponse(history);
    },
    [setMessages, isTyping, messages, streamResponse]
  );

  const handleRegenerate = useCallback(() => {
    if (isTyping) return;
    // Find the last bot message and remove it, then re-stream
    setMessages((prev) => {
      let lastBotIdx = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].role === "bot") { lastBotIdx = i; break; }
      }
      if (lastBotIdx === -1) return prev;
      return prev.slice(0, lastBotIdx);
    });
    setIsTyping(true);

    const withoutLastBot = (() => {
      let lastBotIdx = -1;
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].role === "bot") { lastBotIdx = i; break; }
      }
      if (lastBotIdx === -1) return messages;
      return messages.slice(0, lastBotIdx);
    })();

    const history = withoutLastBot.map((m) => ({ role: m.role, content: m.content }));
    streamResponse(history);
  }, [isTyping, messages, setMessages, streamResponse]);

  useEffect(() => {
    if (pendingPrompt) {
      sendMessage(pendingPrompt);
      clearPendingPrompt();
    }
  }, [pendingPrompt, sendMessage, clearPendingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Messages area */}
      <div className="scrollbar-thin flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
        {messages.length === 0 && !isTyping ? (
          <WelcomeScreen onPrompt={sendMessage} />
        ) : (
          <div className="mx-auto max-w-3xl px-4 py-6">
            <div className="flex flex-col gap-5">
              {messages.map((msg, idx) => (
                <ChatMessageComponent
                  key={msg.id}
                  message={msg}
                  isLast={idx === messages.length - 1}
                  isTyping={isTyping}
                  onRegenerate={handleRegenerate}
                />
              ))}
              {isTyping && (messages.length === 0 || messages[messages.length - 1]?.content !== "") && (
                <TypingIndicator />
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="border-t border-border bg-card/50 px-4 py-3">
        <form onSubmit={handleSubmit} className="mx-auto flex max-w-3xl items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Send a message..."
            className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
            disabled={isTyping}
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </form>
        <p className="mx-auto mt-2 max-w-3xl text-center text-[10px] text-muted-foreground/40">
          SmartAssist AI uses FAQ matching and generative AI. Responses may not always be accurate.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
