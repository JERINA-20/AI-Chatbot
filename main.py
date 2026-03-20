import os
from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv()

# Initialize FastAPI
app = FastAPI()

# Initialize Gemini client
client = genai.Client(api_key=os.getenv("AIzaSyC58mGVdSWtFkpUm21FX95RW_NXYAn0Fzk"))

# Request model
class ChatRequest(BaseModel):
    message: str

# -------------------------
# FAQ KNOWLEDGE BASE
# -------------------------

faq_database = [
    {
        "intents": ["where is my order", "track order", "order status"],
        "keywords": ["order", "track", "delivery", "shipping"],
        "response": "Your order is currently out for delivery and should arrive today by 6 PM.",
        "category": "Order Tracking",
    },
    {
        "intents": ["refund policy", "refund", "money back"],
        "keywords": ["refund", "return", "money"],
        "response": "You can request a refund within 7 days of delivery if the item is unused.",
        "category": "Refunds",
    },
    {
        "intents": ["contact support", "talk to agent", "customer service"],
        "keywords": ["support", "help", "contact"],
        "response": "You can contact our support team via live chat, email, or phone.",
        "category": "Support",
    },
]

# -------------------------
# FAQ MATCHING FUNCTION
# -------------------------

def check_faq(user_input: str):
    text = user_input.lower()

    for item in faq_database:

        # Check intents
        for intent in item["intents"]:
            if intent in text:
                return item["response"]

        # Check keyword matches
        keyword_matches = sum(1 for kw in item["keywords"] if kw in text)

        if keyword_matches >= 2:
            return item["response"]

    return None


# -------------------------
# GEMINI GENERATION
# -------------------------

def ask_gemini(prompt: str):

    response = client.models.generate_content(
        model="gemini-1.5-flash",
        contents=prompt,
    )

    return response.text


# -------------------------
# CHAT API
# -------------------------

@app.post("/chat")
def chat(req: ChatRequest):

    user_message = req.message

    # First check FAQ
    faq_answer = check_faq(user_message)

    if faq_answer:
        return {
            "reply": faq_answer,
            "source": "faq"
        }

    # Otherwise call Gemini
    try:
        ai_reply = ask_gemini(user_message)

        return {
            "reply": ai_reply,
            "source": "gemini"
        }

    except Exception:
        return {
            "reply": "I'm having trouble generating a response right now.",
            "source": "fallback"
        }


# -------------------------
# HEALTH CHECK
# -------------------------

@app.get("/")
def home():
    return {"message": "Indigo Support AI backend running"}