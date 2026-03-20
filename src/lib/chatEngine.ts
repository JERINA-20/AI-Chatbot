import { faqDatabase, fallbackResponse, type FAQEntry } from "./faqData";
import { supabase } from "@/integrations/supabase/client";

export interface ChatMessage {
  id: string;
  role: "user" | "bot";
  content: string;
  timestamp: Date;
  /** Tracks whether the response came from FAQ or Gemini AI */
  source?: "faq" | "gemini";
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

function computeScore(input: string, entry: FAQEntry): number {
  const inputLower = input.toLowerCase();
  const tokens = tokenize(input);

  for (const intent of entry.intents) {
    if (inputLower.includes(intent)) return 100;
  }

  let keywordScore = 0;
  for (const keyword of entry.keywords) {
    if (tokens.includes(keyword)) keywordScore += 10;
    else if (inputLower.includes(keyword)) keywordScore += 6;
  }

  for (const token of tokens) {
    for (const keyword of entry.keywords) {
      if (keyword.startsWith(token) || token.startsWith(keyword)) {
        keywordScore += 3;
      }
    }
  }

  return keywordScore;
}

/** Try FAQ first; returns the answer or null if no confident match */
export function tryFAQ(userMessage: string): string | null {
  const scores = faqDatabase.map((entry) => ({
    entry,
    score: computeScore(userMessage, entry),
  }));
  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];
  if (best && best.score >= 10) return best.entry.response;
  return null;
}

/** Stream AI response from the edge function */
export async function streamAIResponse(
  conversationHistory: { role: string; content: string }[],
  onDelta: (text: string) => void,
  onDone: () => void,
  onError: (error: string) => void,
) {
  try {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({
        messages: conversationHistory.map((m) => ({
          role: m.role === "bot" ? "assistant" : m.role,
          content: m.content,
        })),
      }),
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({ error: "AI service error" }));
      onError(err.error || "AI service error");
      return;
    }

    if (!resp.body) {
      onError("No response stream");
      return;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let streamDone = false;

    while (!streamDone) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let newlineIndex: number;
      while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
        let line = buffer.slice(0, newlineIndex);
        buffer = buffer.slice(newlineIndex + 1);
        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (line.startsWith(":") || line.trim() === "") continue;
        if (!line.startsWith("data: ")) continue;

        const jsonStr = line.slice(6).trim();
        if (jsonStr === "[DONE]") {
          streamDone = true;
          break;
        }

        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) onDelta(content);
        } catch {
          buffer = line + "\n" + buffer;
          break;
        }
      }
    }

    // Flush remaining buffer
    if (buffer.trim()) {
      for (let raw of buffer.split("\n")) {
        if (!raw) continue;
        if (raw.endsWith("\r")) raw = raw.slice(0, -1);
        if (raw.startsWith(":") || raw.trim() === "") continue;
        if (!raw.startsWith("data: ")) continue;
        const jsonStr = raw.slice(6).trim();
        if (jsonStr === "[DONE]") continue;
        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) onDelta(content);
        } catch { /* ignore */ }
      }
    }

    onDone();
  } catch (e) {
    onError(e instanceof Error ? e.message : "Connection failed");
  }
}

export function createMessage(role: "user" | "bot", content: string, source?: "faq" | "gemini"): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date(),
    source,
  };
}
