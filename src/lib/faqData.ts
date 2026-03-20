export interface FAQEntry {
  intents: string[];
  keywords: string[];
  response: string;
  category: string;
}

export const faqDatabase: FAQEntry[] = [
  {
    intents: ["order tracking", "where is my order", "track order", "order status", "delivery status", "package location"],
    keywords: ["order", "track", "delivery", "package", "shipping", "where", "status", "shipped", "arrive"],
    response: "Your order is currently out for delivery and is expected to arrive today by 6:00 PM. You can track your package in real-time using the tracking link sent to your email. If you need further assistance, feel free to ask!",
    category: "Order Tracking",
  },
  {
    intents: ["refund policy", "refund", "money back", "get refund", "request refund"],
    keywords: ["refund", "money", "back", "return", "policy", "reimburse"],
    response: "You can request a refund within 7 days of delivery, provided the item is in its original condition and packaging. Refunds are typically processed within 3–5 business days after we receive the returned item. Would you like to initiate a refund?",
    category: "Refunds",
  },
  {
    intents: ["return item", "return product", "how to return", "return process", "want to return"],
    keywords: ["return", "send back", "exchange", "swap"],
    response: "To return an item, please visit your Orders page and select 'Request Return' next to the item. You'll receive a prepaid shipping label via email within 24 hours. Items must be returned within 14 days of delivery in their original condition.",
    category: "Returns",
  },
  {
    intents: ["contact support", "talk to agent", "human agent", "speak to someone", "customer service", "help desk"],
    keywords: ["contact", "support", "agent", "human", "speak", "talk", "help", "representative", "person"],
    response: "You can reach our support team through:\n\n• **Live Chat** — Available 24/7 right here\n• **Email** — support@smartassist.ai (response within 2 hours)\n• **Phone** — 1-800-SUPPORT (Mon–Fri, 9 AM – 6 PM EST)\n\nWould you like me to connect you with a live agent?",
    category: "Contact Support",
  },
  {
    intents: ["shipping info", "shipping time", "how long shipping", "delivery time", "shipping cost"],
    keywords: ["shipping", "ship", "deliver", "cost", "free", "express", "standard", "time", "long", "days"],
    response: "We offer the following shipping options:\n\n• **Standard Shipping** — 5–7 business days (Free on orders over $50)\n• **Express Shipping** — 2–3 business days ($9.99)\n• **Next-Day Delivery** — 1 business day ($19.99)\n\nAll orders include tracking. Is there anything else you'd like to know?",
    category: "Shipping",
  },
  {
    intents: ["payment methods", "how to pay", "accepted payments", "payment options"],
    keywords: ["payment", "pay", "credit", "card", "paypal", "apple", "google", "method"],
    response: "We accept the following payment methods:\n\n• Visa, Mastercard, American Express\n• PayPal\n• Apple Pay & Google Pay\n• Bank transfer (for orders over $500)\n\nAll transactions are secured with 256-bit SSL encryption.",
    category: "Payments",
  },
  {
    intents: ["account help", "login issue", "password reset", "cant login", "account locked"],
    keywords: ["account", "login", "password", "reset", "locked", "sign", "access", "forgot"],
    response: "If you're having trouble accessing your account:\n\n1. Click 'Forgot Password' on the login page\n2. Enter your registered email address\n3. Check your inbox for a reset link (valid for 24 hours)\n\nIf your account is locked, please contact support and we'll help you regain access within minutes.",
    category: "Account",
  },
  {
    intents: ["greeting", "hello", "hi", "hey", "good morning", "good afternoon"],
    keywords: ["hello", "hi", "hey", "morning", "afternoon", "evening", "greet"],
    response: "Hello! 👋 Welcome to SmartAssist AI. I'm here to help you with orders, returns, refunds, shipping, and more — or ask me anything else! How can I assist you today?",
    category: "Greeting",
  },
  {
    intents: ["thank you", "thanks", "appreciate it"],
    keywords: ["thank", "thanks", "appreciate", "helpful"],
    response: "You're welcome! 😊 I'm glad I could help. If you have any other questions — about support or anything else — don't hesitate to ask. Have a great day!",
    category: "Thanks",
  },
  {
    intents: ["warranty", "warranty policy", "product warranty", "guarantee"],
    keywords: ["warranty", "guarantee", "covered", "protection", "defect"],
    response: "All our products come with a **12-month warranty** that covers manufacturing defects. Extended warranty plans (24 or 36 months) are available at checkout. To file a warranty claim, contact support with your order number and a description of the issue.",
    category: "Warranty",
  },
  {
    intents: ["cancel order", "cancel my order", "how to cancel", "stop order"],
    keywords: ["cancel", "stop", "void", "abort"],
    response: "You can cancel your order within 1 hour of placing it by visiting your Orders page and clicking 'Cancel Order.' If the order has already been shipped, you'll need to request a return instead. Need help with cancellation?",
    category: "Order Cancellation",
  },
  {
    intents: ["discount", "promo code", "coupon", "sale", "offer"],
    keywords: ["discount", "promo", "coupon", "sale", "offer", "deal", "code", "percent", "off"],
    response: "Check our **Deals** page for current promotions! You can also sign up for our newsletter to receive exclusive discount codes. Enter your promo code at checkout in the 'Discount Code' field.",
    category: "Promotions",
  },
];

export const fallbackResponse =
  "I'm not fully sure about that yet, but I can help you with orders, refunds, returns, shipping, payments, and support policies. Could you rephrase your question or try one of the suggested topics?";
