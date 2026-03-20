import { useState, useCallback } from "react";
import ChatSidebar, { type Conversation } from "@/components/ChatSidebar";
import ChatTopBar from "@/components/ChatTopBar";
import ChatInterface from "@/components/ChatInterface";
import { type ChatMessage } from "@/lib/chatEngine";
import { useIsMobile } from "@/hooks/use-mobile";

interface ConversationState {
  id: string;
  messages: ChatMessage[];
  title: string;
  createdAt: Date;
}

const Index = () => {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [conversations, setConversations] = useState<ConversationState[]>([]);
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const activeConvo = conversations.find((c) => c.id === activeConvoId);
  const activeMessages = activeConvo?.messages ?? [];

  const setActiveMessages = useCallback(
    (updater: React.SetStateAction<ChatMessage[]>) => {
      setConversations((prev) => {
        if (!prev.find((c) => c.id === (activeConvoId ?? ""))) {
          // Create a new conversation
          const newId = crypto.randomUUID();
          const newMessages = typeof updater === "function" ? updater([]) : updater;
          const title = newMessages[0]?.content.slice(0, 40) || "New Chat";
          const newConvo: ConversationState = {
            id: newId,
            messages: newMessages,
            title,
            createdAt: new Date(),
          };
          // We need to set activeConvoId outside this setState
          setTimeout(() => setActiveConvoId(newId), 0);
          return [newConvo, ...prev];
        }
        return prev.map((c) => {
          if (c.id !== activeConvoId) return c;
          const newMessages = typeof updater === "function" ? updater(c.messages) : updater;
          // Update title from first user message
          const firstUser = newMessages.find((m) => m.role === "user");
          const title = firstUser ? firstUser.content.slice(0, 40) : c.title;
          return { ...c, messages: newMessages, title };
        });
      });
    },
    [activeConvoId]
  );

  const handleNewChat = useCallback(() => {
    setActiveConvoId(null);
    setPendingPrompt(null);
    if (isMobile) setSidebarOpen(false);
  }, [isMobile]);

  const handleSelectConvo = useCallback(
    (id: string) => {
      setActiveConvoId(id);
      setPendingPrompt(null);
      if (isMobile) setSidebarOpen(false);
    },
    [isMobile]
  );

  const handleDeleteConvo = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConvoId === id) setActiveConvoId(null);
    },
    [activeConvoId]
  );

  const handleReset = useCallback(() => {
    setActiveConvoId(null);
    setPendingPrompt(null);
  }, []);

  const clearPendingPrompt = useCallback(() => setPendingPrompt(null), []);

  const sidebarConversations: Conversation[] = conversations.map((c) => ({
    id: c.id,
    title: c.title,
    createdAt: c.createdAt,
  }));

  return (
    <div className="flex h-screen w-full bg-background">
      <ChatSidebar
        conversations={sidebarConversations}
        activeId={activeConvoId}
        onSelect={handleSelectConvo}
        onNew={handleNewChat}
        onDelete={handleDeleteConvo}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((p) => !p)}
      />

      {/* Overlay for mobile */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <ChatTopBar onReset={handleReset} />
        <ChatInterface
          messages={activeMessages}
          setMessages={setActiveMessages}
          pendingPrompt={pendingPrompt}
          clearPendingPrompt={clearPendingPrompt}
        />
      </div>
    </div>
  );
};

export default Index;
