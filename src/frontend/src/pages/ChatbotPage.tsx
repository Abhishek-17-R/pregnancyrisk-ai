/**
 * ChatbotPage.tsx — AI Chatbot for maternal health Q&A.
 *
 * Features:
 *   • Message bubble UI (user right, bot left)
 *   • 15 hardcoded Q&A pairs covering pregnancy health topics
 *   • Keyword-based matching to pick the closest answer
 *   • Typing indicator animation before bot reply
 *   • Welcome message on page load
 *   • Suggested prompts for quick interaction
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Layout } from "../components/Layout";

// ─── Q&A Knowledge Base ───────────────────────────────────────────────────────

/**
 * Each entry contains:
 *  - keywords: lowercase words/phrases that trigger this Q&A
 *  - question: canonical question label (unused in UI, for documentation)
 *  - answer: full bot response string
 */
const QA_PAIRS = [
  {
    keywords: ["nutrition", "diet", "eat", "food", "meal", "nutrient"],
    question: "What should I eat during pregnancy?",
    answer:
      "During pregnancy, focus on a balanced diet rich in folic acid (leafy greens, lentils), iron (spinach, red meat), calcium (dairy, tofu), and omega-3 fatty acids (fish, walnuts). Eat 5–6 small meals a day and stay well-hydrated. Avoid raw fish, unpasteurized cheese, and excessive caffeine.",
  },
  {
    keywords: ["warning", "danger", "emergency", "signs", "symptoms", "alert"],
    question: "What are the warning signs in pregnancy?",
    answer:
      "Seek immediate medical attention if you experience: severe headache or vision changes, sudden swelling of hands/face, decreased fetal movement, heavy vaginal bleeding, severe abdominal pain, high fever, or difficulty breathing. These could indicate serious conditions like preeclampsia or placental abruption.",
  },
  {
    keywords: [
      "anc",
      "antenatal",
      "checkup",
      "check-up",
      "prenatal",
      "contact",
    ],
    question: "How many ANC visits are recommended?",
    answer:
      "The World Health Organization (WHO) recommends at least 8 antenatal care (ANC) contact visits during pregnancy — at 12, 20, 26, 30, 34, 36, 38, and 40 weeks. In India, the minimum standard is 4 visits. Regular ANC helps detect complications early and ensures maternal and fetal wellbeing.",
  },
  {
    keywords: [
      "blood pressure",
      "bp",
      "hypertension",
      "preeclampsia",
      "systolic",
      "diastolic",
    ],
    question: "What is blood pressure management in pregnancy?",
    answer:
      "Normal blood pressure in pregnancy is below 130/80 mmHg. High blood pressure (≥140/90 mmHg) is called gestational hypertension. Preeclampsia occurs when hypertension is combined with protein in urine after 20 weeks — it is a serious condition requiring immediate care. Regular monitoring at every ANC visit is essential.",
  },
  {
    keywords: [
      "diabetes",
      "gestational",
      "sugar",
      "glucose",
      "insulin",
      "gtt",
      "ogtt",
    ],
    question: "What is gestational diabetes?",
    answer:
      "Gestational diabetes (GDM) is high blood sugar that develops during pregnancy. It occurs when the body cannot produce enough insulin to meet increased needs. Diagnosed via Oral Glucose Tolerance Test (OGTT) at 24–28 weeks. Management includes a healthy diet, regular exercise, blood glucose monitoring, and sometimes insulin therapy. It usually resolves after delivery.",
  },
  {
    keywords: [
      "bmi",
      "body mass",
      "weight",
      "overweight",
      "obesity",
      "underweight",
    ],
    question: "What is BMI and why does it matter in pregnancy?",
    answer:
      "BMI (Body Mass Index) is weight (kg) divided by height² (m²). Normal pre-pregnancy BMI is 18.5–24.9. Underweight (<18.5) increases risk of preterm birth and low birth weight. Overweight/obese (>25/30) increases risk of gestational diabetes, hypertension, and C-section. Recommended weight gain during pregnancy depends on pre-pregnancy BMI.",
  },
  {
    keywords: ["doctor", "hospital", "consult", "appointment", "see"],
    question: "When should I see a doctor during pregnancy?",
    answer:
      "See a doctor immediately if you experience: no fetal movement for >12 hours after 28 weeks, severe vomiting, high fever (>38.5°C), vision problems, sudden swelling, painful urination, vaginal bleeding, or severe headaches. Routine visits should be scheduled as per ANC schedule. Don't skip appointments — early detection saves lives.",
  },
  {
    keywords: ["iron", "anemia", "hemoglobin", "haemoglobin", "pale"],
    question: "What is iron deficiency and anemia in pregnancy?",
    answer:
      "Anemia in pregnancy is defined as hemoglobin <11 g/dL. Iron-deficiency anemia is the most common type, affecting ~50% of pregnant women in India. Symptoms include fatigue, breathlessness, and pallor. Treatment involves iron + folic acid supplements, iron-rich foods (spinach, jaggery, liver), and vitamin C to aid absorption. Severe anemia requires medical intervention.",
  },
  {
    keywords: [
      "c-section",
      "cesarean",
      "caesarean",
      "normal",
      "delivery",
      "birth",
    ],
    question: "What is the difference between C-section and normal delivery?",
    answer:
      "Normal (vaginal) delivery is the natural birth process and generally preferred when safe — recovery is faster (1–2 days). C-section (Cesarean) is a surgical delivery recommended when vaginal birth poses risks, e.g., breech position, placenta previa, prolonged labor, or fetal distress. Recovery takes 4–6 weeks. The decision is based on medical assessment, not personal preference alone.",
  },
  {
    keywords: [
      "schemes",
      "yojana",
      "government",
      "benefit",
      "scheme",
      "subsidy",
      "jsy",
      "pmmvy",
    ],
    question: "What government schemes are available for pregnant women?",
    answer:
      "Key Indian government schemes include:\n• JSY (Janani Suraksha Yojana) — cash incentive for institutional delivery\n• PMMVY — ₹5,000 maternity benefit for first live birth\n• JSSK — free delivery and treatment for pregnant women at public facilities\n• Poshan Abhiyaan — nutrition support program\n• RSBY / PM-JAY — health insurance for BPL families\nVisit your nearest Anganwadi centre or PHC to apply.",
  },
  {
    keywords: [
      "folic",
      "folate",
      "folic acid",
      "neural",
      "defect",
      "supplement",
    ],
    question: "Why is folic acid important in pregnancy?",
    answer:
      "Folic acid (Vitamin B9) is crucial for the development of the baby's brain and spinal cord. It prevents neural tube defects like spina bifida. It is recommended to take 400–800 mcg of folic acid daily starting at least 1 month before conception through the first trimester. It's naturally found in leafy vegetables, legumes, and fortified cereals.",
  },
  {
    keywords: [
      "trimester",
      "first",
      "second",
      "third",
      "week",
      "month",
      "stage",
    ],
    question: "What happens in each trimester of pregnancy?",
    answer:
      "• 1st Trimester (Weeks 1–12): Baby's organs form; you may experience morning sickness, fatigue, and mood changes.\n• 2nd Trimester (Weeks 13–26): Growth accelerates; you'll feel fetal movement (quickening) around week 18–20; energy often returns.\n• 3rd Trimester (Weeks 27–40): Rapid weight gain; Braxton Hicks contractions; baby descends in preparation for birth.",
  },
  {
    keywords: ["exercise", "yoga", "walk", "workout", "physical", "activity"],
    question: "What exercises are safe during pregnancy?",
    answer:
      "Safe exercises include: brisk walking (30 min/day), prenatal yoga, swimming, and low-impact aerobics. Avoid contact sports, heavy lifting, and high-altitude activities. Exercise helps manage weight, reduce back pain, improve sleep, and prepare the body for labor. Always consult your doctor before starting a new exercise routine.",
  },
  {
    keywords: ["preterm", "premature", "early", "labor", "contractions"],
    question: "What are the signs of preterm labor?",
    answer:
      "Preterm labor occurs before 37 weeks. Warning signs include: regular contractions every 10 minutes or less, pelvic pressure, lower back pain, vaginal discharge changes, or fluid leakage. If you experience these before 37 weeks, contact your doctor immediately. Preterm birth is a leading cause of infant mortality and morbidity.",
  },
  {
    keywords: [
      "stress",
      "mental",
      "anxiety",
      "depression",
      "mood",
      "emotion",
      "worry",
    ],
    question: "How does stress affect pregnancy?",
    answer:
      "Chronic stress in pregnancy can increase risk of preterm birth, low birth weight, and complications. It can cause hypertension and weaken immunity. Managing stress is vital — practice deep breathing, meditation, prenatal yoga, and maintain social support. If you feel persistent sadness or anxiety, speak to a healthcare provider. Perinatal mental health is as important as physical health.",
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

/** Chat message model */
interface ChatMessage {
  id: number;
  role: "user" | "bot";
  text: string;
  timestamp: Date;
}

/** Bot's welcome message shown on page load */
const WELCOME_MESSAGE: ChatMessage = {
  id: 0,
  role: "bot",
  text: "Hello! 👋 I'm your Maternal Health Assistant. I can answer questions about pregnancy nutrition, warning signs, ANC visits, blood pressure, gestational diabetes, government schemes, and more. How can I help you today?",
  timestamp: new Date(),
};

/** Quick-start suggested prompts */
const SUGGESTED_PROMPTS = [
  "Nutrition during pregnancy",
  "Warning signs",
  "ANC visits",
  "Government schemes",
  "What is BMI?",
];

// ─── Keyword Matching ─────────────────────────────────────────────────────────

/**
 * Finds the best matching Q&A entry based on keyword overlap with user input.
 * Returns a fallback message if no keywords match.
 *
 * @param userInput - raw text from the user
 * @returns best matching answer string
 */
function findBestAnswer(userInput: string): string {
  const lower = userInput.toLowerCase();

  let bestScore = 0;
  let bestAnswer = "";

  for (const qa of QA_PAIRS) {
    // Count how many keywords from this Q&A are present in the user input
    const score = qa.keywords.filter((kw) => lower.includes(kw)).length;
    if (score > bestScore) {
      bestScore = score;
      bestAnswer = qa.answer;
    }
  }

  if (bestScore > 0) return bestAnswer;

  // Fallback when no keywords match
  return "I'm not sure about that specific topic. I can help with pregnancy nutrition, warning signs, ANC visits, blood pressure, gestational diabetes, BMI, iron deficiency, delivery types, and government schemes. Please try rephrasing your question!";
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ChatbotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(1);

  // Scroll to bottom after each render — no dependencies needed since bottomRef is stable
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  /**
   * Sends a user message and schedules a bot reply.
   * Flow: add user message → show typing indicator → add bot reply after delay.
   */
  const sendMessage = () => {
    const text = inputValue.trim();
    if (!text || isTyping) return;

    // Append user message
    const userMsg: ChatMessage = {
      id: nextIdRef.current++,
      role: "user",
      text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    // Simulate bot "thinking" with 1.2s delay
    setTimeout(() => {
      const botMsg: ChatMessage = {
        id: nextIdRef.current++,
        role: "bot",
        text: findBestAnswer(text),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
      inputRef.current?.focus();
    }, 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  const handleSuggestedPrompt = (prompt: string) => {
    setInputValue(prompt);
    inputRef.current?.focus();
  };

  return (
    <Layout>
      <div className="flex flex-col h-full p-6 gap-4">
        {/* ── Page Header ────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Bot size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-display font-semibold text-foreground">
              Maternal Health Chatbot
            </h1>
            <p className="text-sm text-muted-foreground">
              Ask questions about pregnancy health, nutrition, and support
            </p>
          </div>
          {/* Online status badge */}
          <span className="ml-auto badge-success text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-foreground inline-block mr-1.5" />
            Online
          </span>
        </div>

        {/* ── Chat Window ────────────────────────────────────────────── */}
        <div
          data-ocid="chatbot.panel"
          className="flex-1 elevation-card overflow-hidden flex flex-col min-h-0"
        >
          {/* Scrollable message area */}
          <ScrollArea className="flex-1 p-4">
            <div className="flex flex-col gap-4">
              {messages.map((msg) => (
                <ChatBubble key={msg.id} message={msg} />
              ))}

              {/* Typing indicator — shown while bot is "thinking" */}
              {isTyping && (
                <div
                  data-ocid="chatbot.loading_state"
                  className="flex items-end gap-2"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
                    <Bot size={14} className="text-primary" />
                  </div>
                  <div className="bg-muted border border-border rounded-2xl rounded-bl-none px-4 py-3">
                    <TypingDots />
                  </div>
                </div>
              )}

              {/* Scroll anchor at the bottom of message list */}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>

          {/* ── Input Area ─────────────────────────────────────────── */}
          <div className="border-t border-border p-4 bg-card shrink-0">
            {/* Suggested prompts row */}
            <div className="flex flex-wrap gap-2 mb-3">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  type="button"
                  key={prompt}
                  onClick={() => handleSuggestedPrompt(prompt)}
                  data-ocid={`chatbot.prompt.${prompt.toLowerCase().replace(/\s+/g, "_").replace(/\?/g, "")}`}
                  className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-smooth"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Text input + send button */}
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                data-ocid="chatbot.input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about pregnancy health, nutrition, warning signs..."
                disabled={isTyping}
                aria-label="Chat message input"
              />
              <Button
                data-ocid="chatbot.send_button"
                onClick={sendMessage}
                disabled={!inputValue.trim() || isTyping}
                size="icon"
                className="shrink-0"
                aria-label="Send message"
              >
                <Send size={16} />
              </Button>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground text-center shrink-0">
          ⚠️ This chatbot provides general health information only. Always
          consult a qualified healthcare professional for medical advice.
        </p>
      </div>
    </Layout>
  );
}

// ─── Chat Bubble Sub-component ────────────────────────────────────────────────

/** Renders a single chat message bubble (user or bot) */
function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex items-end gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar icon */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser
            ? "bg-secondary/30 border border-secondary/40"
            : "bg-primary/20 border border-primary/30"
        }`}
      >
        {isUser ? (
          <User size={14} className="text-secondary-foreground" />
        ) : (
          <Bot size={14} className="text-primary" />
        )}
      </div>

      {/* Message bubble */}
      <div
        className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
          isUser
            ? "bg-primary text-primary-foreground rounded-br-none"
            : "bg-muted border border-border text-foreground rounded-bl-none"
        }`}
      >
        {message.text}
        {/* Timestamp */}
        <p
          className={`text-[10px] mt-1.5 ${
            isUser ? "text-primary-foreground/60" : "text-muted-foreground"
          }`}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}

// ─── Typing Dots Animation ────────────────────────────────────────────────────

/** Three animated dots indicating the bot is composing a response */
function TypingDots() {
  return (
    <div className="flex gap-1 items-center h-4">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce"
          style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.9s" }}
        />
      ))}
    </div>
  );
}
