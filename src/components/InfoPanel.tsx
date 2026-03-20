import { MessageSquare, Package, RotateCcw, HelpCircle, Headphones, Truck, CreditCard } from "lucide-react";

interface InfoPanelProps {
  onQuickPrompt: (prompt: string) => void;
}

const quickPrompts = [
  { text: "Where is my order?", icon: Package },
  { text: "What is your refund policy?", icon: RotateCcw },
  { text: "How do I contact support?", icon: Headphones },
  { text: "I want to return my item", icon: RotateCcw },
  { text: "What are the shipping options?", icon: Truck },
  { text: "What payment methods do you accept?", icon: CreditCard },
];

const features = [
  { title: "Instant Answers", desc: "Get immediate responses to common support questions" },
  { title: "Order Tracking", desc: "Check your order status and delivery updates" },
  { title: "Smart Routing", desc: "Connects you to human agents when needed" },
];

const InfoPanel = ({ onQuickPrompt }: InfoPanelProps) => {
  return (
    <div className="flex flex-col gap-5">
      {/* About Card */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-card">
        <div className="mb-3 flex items-center gap-2">
          <MessageSquare size={18} className="text-primary" />
          <h2 className="text-sm font-semibold">AI Support Assistant</h2>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Get instant help with orders, returns, refunds, shipping, and account issues. Our AI assistant is available 24/7 to provide fast, accurate support.
        </p>
      </div>

      {/* Features */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-card">
        <h3 className="mb-3 text-sm font-semibold">Key Features</h3>
        <div className="flex flex-col gap-3">
          {features.map((f) => (
            <div key={f.title} className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <HelpCircle size={12} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">{f.title}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-card">
        <h3 className="mb-3 text-sm font-semibold">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((p) => (
            <button
              key={p.text}
              onClick={() => onQuickPrompt(p.text)}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground transition-all hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
            >
              <p.icon size={13} />
              {p.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InfoPanel;
