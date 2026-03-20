import { Bot, User, Copy, Check, RefreshCw } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { type ChatMessage as ChatMessageType } from "@/lib/chatEngine";

interface ChatMessageProps {
  message: ChatMessageType;
  isLast?: boolean;
  isTyping?: boolean;
  onRegenerate?: () => void;
}

const ChatMessage = ({ message, isLast, isTyping, onRegenerate }: ChatMessageProps) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`group flex gap-3 animate-slide-up ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-primary" : "bg-primary/10"
        }`}
      >
        {isUser ? (
          <User size={14} className="text-primary-foreground" />
        ) : (
          <Bot size={16} className="text-primary" />
        )}
      </div>
      <div className={`max-w-[75%] ${isUser ? "text-right" : ""}`}>
        <div
          className={`inline-block rounded-2xl px-4 py-2.5 ${
            isUser
              ? "rounded-tr-md bg-user-bubble text-user-bubble-foreground"
              : "rounded-tl-md bg-bot-bubble text-bot-bubble-foreground"
          }`}
        >
          <div className="prose prose-sm max-w-none text-sm leading-relaxed [&_p]:m-0 [&_ul]:my-1 [&_li]:my-0">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        </div>
        {/* Action buttons for bot messages */}
        {!isUser && message.content && (
          <div className="mt-1 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
            {message.source && (
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                {message.source === "faq" ? "FAQ" : "Gemini AI"}
              </span>
            )}
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? "Copied" : "Copy"}
            </button>
            {isLast && !isTyping && onRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <RefreshCw size={12} />
                Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
