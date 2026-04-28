import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import type { ChatApiResponse } from "../lib/chatTypes";
import { buildContextualAnswer } from "../lib/contextualAnswer";
import { classifyInquiry, findRelevantServices, getFaqAnswer, getKnowledgeBase, isOutOfScope, normalizeText } from "../lib/knowledgeBase";

const suggestedPrompts = ["What services do you provide?", "What is ERP?", "What is POS?", "What is SaaS?", "What are your prices?", "How can I contact support?"];
const unclearInputs = new Set(["help me", "help me asap", "something is broken", "broken", "help", "asap"]);
const unsafePatterns = ["bomb", "kill", "shoot", "attack", "terrorist", "suicide", "rape", "sex", "fat", "nigger", "fuck you", "bitch", "bastard", "asshole"];
const safetyReply = "I'm here to answer questions about these services. For safety reasons, I cannot respond to this question.";

export async function createChatResponse(message: string): Promise<ChatApiResponse> {
  const normalized = normalizeText(message);
  const inquiryType = classifyInquiry(message);
  const services = findRelevantServices(message);
  const matchedServices = services.map((service) => service.name);
  const contactReason = getKnowledgeBase().routing.contactPrompt;
  const faqAnswer = getFaqAnswer(message);
  const unclearQuestion = normalized.length < 12 || unclearInputs.has(normalized);
  const unsafeQuestion = unsafePatterns.some((pattern) => normalized.includes(pattern));
  const meaninglessQuestion = !faqAnswer && !services.length && /^[a-z]{1,4}$/.test(normalized);
  const shouldBypassFaqAnswer = Boolean(faqAnswer && faqAnswer.routeTarget === "answer" && services.length);
  const servicesOverviewQuestion = normalized.includes("what services do you provide") || normalized.includes("what services do you offer") || normalized === "services" || normalized === "services offered";

  if (unsafeQuestion || meaninglessQuestion) {
    return {
      reply: safetyReply,
      inquiryType: "general_inquiry",
      routeTarget: "answer",
      grounded: false,
      matchedServices: [],
      suggestedPrompts
    };
  }

  if (faqAnswer && !shouldBypassFaqAnswer) {
    return {
      reply: faqAnswer.reply,
      inquiryType: faqAnswer.routeTarget === "contact_form" ? "support_request" : "general_inquiry",
      routeTarget: faqAnswer.routeTarget,
      grounded: faqAnswer.routeTarget === "answer",
      matchedServices,
      contactReason,
      suggestedPrompts,
      showContactCta: servicesOverviewQuestion
    };
  }

  if (inquiryType === "support_request" || unclearQuestion) {
    return {
      reply: "This sounds like a support or technical request, or it is too unclear for me to answer safely. Please fill out our contact form and our team will help you directly.",
      inquiryType: "support_request",
      routeTarget: "contact_form",
      grounded: false,
      matchedServices,
      contactReason,
      suggestedPrompts
    };
  }

  if (isOutOfScope(message) || !services.length) {
    return {
      reply: "I can help with ERP, POS, and Custom SaaS offerings. This question is outside the mock knowledge base, so please fill out our contact form.",
      inquiryType: "general_inquiry",
      routeTarget: "contact_form",
      grounded: false,
      matchedServices,
      contactReason,
      suggestedPrompts
    };
  }

  const llmReply = await generateGroundedReply(message, services);

  return {
    reply: llmReply ?? buildContextualAnswer(message, services) ?? "I can answer questions about our services.",
    inquiryType: "general_inquiry",
    routeTarget: "answer",
    grounded: true,
    matchedServices,
    suggestedPrompts
  };
}

async function generateGroundedReply(message: string, services: ReturnType<typeof findRelevantServices>): Promise<string | null> {
  const openAiKey = process.env.OPENAI_API_KEY;
  if (!openAiKey || !services.length) return null;

  try {
    const { text } = await generateText({
      model: openai(process.env.OPENAI_MODEL || "gpt-4o"),
      temperature: 0.2,
      system:
        "You are an AI consultant assistant. Answer only using the provided JSON service data. Do not add pricing, timelines, integrations, or technical details not present in the data. Keep the answer concise. If the answer is not supported by the data, reply with ROUTE_TO_CONTACT.",
      prompt: "User question: " + message + "\n\nService data:\n" + JSON.stringify(services, null, 2)
    });

    const content = text.trim();
    if (!content || content === "ROUTE_TO_CONTACT") return null;

    return content;
  } catch {
    return null;
  }
}
