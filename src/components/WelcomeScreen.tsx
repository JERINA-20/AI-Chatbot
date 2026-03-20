import { Bot, Sparkles, BookOpen, Code, HelpCircle, Package, MessageCircle } from "lucide-react";

interface WelcomeScreenProps {
  onPrompt: (text: string) => void;
}

const suggestions = [
  { text: "What is machine learning?", icon: Sparkles, color: "text-primary" },
  { text: "Where is my order?", icon: Package, color: "text-primary" },
  { text: "What is your refund policy?", icon: HelpCircle, color: "text-primary" },
  { text: "Write a short professional email", icon: MessageCircle, color: "text-primary" },
  { text: "Give me AI project ideas", icon: Code, color: "text-primary" },
  { text: "Explain deep learning simply", icon: BookOpen, color: "text-primary" },
];

const WelcomeScreen = ({ onPrompt }: WelcomeScreenProps) => (
  <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-5">
      <Bot size={32} className="text-primary" />
    </div>
    <h2 className="text-xl font-bold mb-1">How can I help you today?</h2>
    <p className="mb-8 max-w-md text-center text-sm text-muted-foreground">
      I can answer support questions, explain concepts, write content, and help with general knowledge. Try one of the prompts below.
    </p>
    <div className="grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
      {suggestions.map((s) => (
        <button
          key={s.text}
          onClick={() => onPrompt(s.text)}
          className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-left text-sm font-medium text-foreground shadow-card transition-all hover:border-primary/30 hover:bg-primary/5 hover:shadow-elevated"
        >
          <s.icon size={16} className={s.color} />
          {s.text}
        </button>
      ))}
    </div>
  </div>
);

export default WelcomeScreen;
