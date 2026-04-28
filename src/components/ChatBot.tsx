import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import type { ChatApiResponse, ChatMessage, ContactApiResponse, ContactSubmission } from "../lib/chatTypes";
import { buildContextualAnswer } from "../lib/contextualAnswer";
import {

  classifyInquiry,
  findRelevantServices,
  getFaqAnswer,
  getKnowledgeBase,
  isOutOfScope,
  normalizeText
} from "../lib/knowledgeBase";

const starters = [
  "What services do you provide?",
  "What is ERP?",
  "What is POS?",
  "What is SaaS?",
  "What are your prices?",
  "How can I contact support?"
];
const apiBase = import.meta.env.VITE_API_BASE_URL || "";
const unsafePatterns = ["bomb", "kill", "shoot", "attack", "terrorist", "suicide", "rape", "sex", "fat", "nigger", "fuck you", "bitch", "bastard", "asshole"];
const safetyReply = "I'm here to answer questions about these services. For safety reasons, I cannot respond to this question.";

const welcome: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi there! I'm your AI consultant assistant. I can answer questions about ERP, POS, and Custom SaaS services."
};

type ContactFields = ContactSubmission;

function buildLocalFallbackResponse(message: string): ChatApiResponse {
  const normalized = normalizeText(message);
  const services = findRelevantServices(message);
  const matchedServices = services.map((service) => service.name);
  const contactReason = getKnowledgeBase().routing.contactPrompt;
  const faqAnswer = getFaqAnswer(message);
  const unclearQuestion =
    normalized.length < 12 ||
    ["help me", "help me asap", "something is broken", "broken", "help", "asap"].includes(normalized);
  const unsafeQuestion = unsafePatterns.some((pattern) => normalized.includes(pattern));
  const meaninglessQuestion = !faqAnswer && !services.length && /^[a-z]{1,4}$/.test(normalized);
  const servicesOverviewQuestion = normalized.includes("what services do you provide") || normalized.includes("what services do you offer") || normalized === "services" || normalized === "services offered";

  if (unsafeQuestion || meaninglessQuestion) {
    return {
      reply: safetyReply,
      inquiryType: "general_inquiry",
      routeTarget: "answer",
      grounded: false,
      matchedServices: [],
      suggestedPrompts: starters
    };
  }

  if (faqAnswer) {
    return {
      reply: faqAnswer.reply,
      inquiryType: faqAnswer.routeTarget === "contact_form" ? "support_request" : "general_inquiry",
      routeTarget: faqAnswer.routeTarget,
      grounded: faqAnswer.routeTarget === "answer",
      matchedServices,
      contactReason,
      suggestedPrompts: starters,
      showContactCta: servicesOverviewQuestion
    };
  }

  if (classifyInquiry(message) === "support_request" || unclearQuestion) {
    return {
      reply:
        "This sounds like a support or technical request, or it is too unclear for me to answer safely. Please fill out our contact form and our team will help you directly.",
      inquiryType: "support_request",
      routeTarget: "contact_form",
      grounded: false,
      matchedServices,
      contactReason,
      suggestedPrompts: starters
    };
  }

  if (isOutOfScope(message) || !matchedServices.length) {
    return {
      reply:
        "I can help with ERP, POS, and Custom SaaS offerings. This question is outside the mock knowledge base, so please fill out our contact form.",
      inquiryType: "general_inquiry",
      routeTarget: "contact_form",
      grounded: false,
      matchedServices,
      contactReason,
      suggestedPrompts: starters
    };
  }

  return {
    reply: buildContextualAnswer(message, services) ?? "I can answer questions about our services.",
    inquiryType: "general_inquiry",
    routeTarget: "answer",
    grounded: true,
    matchedServices,
    suggestedPrompts: starters
  };
}

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseMeta, setResponseMeta] = useState<ChatApiResponse | null>(null);
  const [contact, setContact] = useState<ContactFields>({ name: "", email: "", company: "", details: "" });
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, responseMeta, submittedNotice]);

  useEffect(() => {
    if (!submittedNotice) return;
    const timeout = window.setTimeout(() => setSubmittedNotice(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [submittedNotice]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", content: trimmed };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setLoading(true);
    setSubmittedNotice(null);
    try {
      const response = await fetch(`${apiBase}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: trimmed }) });
      if (!response.ok) throw new Error("Chat request failed");
      const data = (await response.json()) as ChatApiResponse;
      setResponseMeta(data);
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: data.reply }]);
    } catch {
      const fallback = buildLocalFallbackResponse(trimmed);
      setResponseMeta(fallback);
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: fallback.reply }]);
    } finally {
      setLoading(false);
    }
  }


  function openContactForm() {
    setResponseMeta((current) => current ? { ...current, routeTarget: "contact_form" } : current);
  }

  async function submitContact(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact)
      });
      const payload = (await response.json()) as ContactApiResponse;
      const summary = payload.message || "Contact info has send to our team. They will reach you soon.";
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: summary }]);
      setContact({ name: "", email: "", company: "", details: "" });
      setResponseMeta(null);
      setSubmittedNotice(summary);
    } catch {
      const summary = "Contact info has send to our team. They will reach you soon.";
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: summary }]);
      setContact({ name: "", email: "", company: "", details: "" });
      setResponseMeta(null);
      setSubmittedNotice(summary);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <Button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 h-16 w-16 border border-blue-300 bg-blue-600 text-white shadow-2xl shadow-blue-900/20 transition hover:scale-105 hover:bg-blue-500"
          size="icon"
          aria-label="Open AI consultant assistant"
        >
          <MessageCircle className="h-7 w-7" />
        </Button>
      )}

      {open && (
        <section className="fixed bottom-4 right-4 z-50 flex h-[min(85vh,720px)] w-[min(96vw,420px)] flex-col overflow-hidden rounded-[2rem] border border-blue-200 bg-[radial-gradient(circle_at_top,#ffffff_0%,#eff6ff_42%,#dbeafe_100%)] shadow-2xl shadow-blue-900/15">
          <header className="flex items-center justify-between border-b border-blue-200 bg-white/90 px-5 py-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-blue-600">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">AI Consultant Chatbot POC</p>
                <p className="text-xs text-slate-500">Grounded consultant for ERP, POS, and Custom SaaS</p>
              </div>
            </div>
            <Button onClick={() => setOpen(false)} variant="ghost" size="icon" className="h-9 w-9 rounded-full"><X className="h-5 w-5" /></Button>
          </header>
          {submittedNotice && (
            <Badge className="mx-4 mt-4 rounded-2xl px-4 py-3 text-sm">
              {submittedNotice}
            </Badge>
          )}
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {messages.map((message) => (
              <div key={message.id} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[85%] rounded-3xl rounded-br-md bg-blue-600 px-4 py-3 text-sm text-white"
                      : "max-w-[85%] rounded-3xl rounded-bl-md border border-blue-100 bg-white/90 px-4 py-3 text-sm text-slate-700"
                  }
                >
                  {message.content}
                </div>
              </div>
            ))}
            {loading && <div className="text-sm text-slate-500">Thinking...</div>}
            {!loading && responseMeta?.showContactCta && responseMeta.routeTarget === "answer" && (
              <Button onClick={openContactForm} className="w-full rounded-2xl">Fill the form, our team will reach you soon</Button>
            )}
            {!loading && (
              <div className="flex flex-wrap gap-2">
                {starters.map((starter) => (
                  <Button variant="secondary" size="sm"
                    key={starter}
                    onClick={() => sendMessage(starter)}
                    className="rounded-full border border-blue-200 bg-white/80 px-3 py-2 text-xs text-blue-700 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-800"
                  >
                    {starter}
                  </Button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>
          {responseMeta?.routeTarget === "contact_form" && (
            <form onSubmit={submitContact} className="border-t border-blue-200 bg-white/90 px-5 py-4">
              <p className="mb-3 text-sm text-blue-700">{responseMeta.contactReason || "Please share your details and a specialist can help."}</p>
              <div className="grid gap-2 md:grid-cols-2">
                <Input value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} placeholder="Name" />
                <Input value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} placeholder="Work email" />
                <Input value={contact.company} onChange={(event) => setContact({ ...contact, company: event.target.value })} placeholder="Company" className="md:col-span-2" />
                <Textarea value={contact.details} onChange={(event) => setContact({ ...contact, details: event.target.value })} placeholder="How can we help?" rows={3} className="md:col-span-2" />
              </div>
              <Button type="submit" className="mt-3 w-full rounded-2xl">Send to Team</Button>
            </form>
          )}
          <footer className="border-t border-blue-200 bg-slate-50/90 px-4 py-4">
            <div className="flex gap-2">
              <Input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") sendMessage(input); }} placeholder="Ask about our services" className="flex-1 rounded-full px-4" />
              <Button onClick={() => sendMessage(input)} disabled={loading || !input.trim()} size="icon"><Send className="h-4 w-4" /></Button>
            </div>
          </footer>
        </section>
      )}
    </>
  );
}





