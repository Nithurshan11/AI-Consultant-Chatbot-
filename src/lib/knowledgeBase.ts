import knowledgeBase from "../data/techloom-knowledge.json";

type ServiceRecord = (typeof knowledgeBase.services)[number];

const supportKeywords = ["bug", "issue", "broken", "error", "not working", "fix", "troubleshoot", "support", "login", "account", "crash", "debug", "integration", "api", "database", "server", "latency", "downtime", "implementation", "technical"];
const outOfScopeKeywords = ["price", "pricing", "cost", "quote", "timeline", "deadline", "sla", "guarantee"];

export function normalizeText(value: string) {
  return value.toLowerCase().trim();
}

export function getKnowledgeBase() {
  return knowledgeBase;
}

export function classifyInquiry(message: string) {
  const normalized = normalizeText(message);
  return supportKeywords.some((keyword) => normalized.includes(keyword)) ? "support_request" : "general_inquiry";
}

export function findRelevantServices(message: string): ServiceRecord[] {
  const normalized = normalizeText(message);
  return knowledgeBase.services.filter((service) => service.keywords.some((keyword) => normalized.includes(keyword)));
}

export function isOutOfScope(message: string) {
  const normalized = normalizeText(message);
  return outOfScopeKeywords.some((keyword) => normalized.includes(keyword));
}

export function buildDeterministicAnswer(services: ServiceRecord[]) {
  if (!services.length) return null;
  return services.map((service) => `${service.name}: ${service.shortDescription}`).join(" ");
}

export function getFaqAnswer(message: string) {
  const normalized = normalizeText(message);

  if (
    normalized.includes("what services do you provide") ||
    normalized.includes("what services do you offer") ||
    normalized === "services" ||
    normalized === "services offered"
  ) {
    return {
      reply: "We offer branding and identity, web designing and development, and social media management.",
      routeTarget: "answer" as const
    };
  }

  if (normalized === "what is erp" || normalized.includes("tell me about your erp")) {
    return {
      reply:
        "ERP helps companies manage inventory, sales, finance, and other business processes in a centralized system.",
      routeTarget: "answer" as const
    };
  }

  if (
    normalized === "what is pos" ||
    normalized.includes("do you offer pos software") ||
    normalized.includes("tell me about pos")
  ) {
    return {
      reply:
        "POS is a fast, secure point-of-sale system for retail businesses, helping track sales, manage inventory, and generate reports.",
      routeTarget: "answer" as const
    };
  }

  if (
    normalized === "what is saas" ||
    normalized === "what is a saas" ||
    normalized === "saas" ||
    normalized.includes("tell me about custom saas") ||
    normalized.includes("do you develop custom software")
  ) {
    return {
      reply:
        "Custom SaaS solutions can be tailored to unique business needs, from workflow automation to full enterprise solutions.",
      routeTarget: "answer" as const
    };
  }

  if (
    normalized.includes("what are your prices") ||
    normalized.includes("do you have subscription plans") ||
    normalized.includes("pricing") ||
    normalized.includes("price")
  ) {
    return {
      reply:
        "Pricing depends on the service and business requirements. Please fill out our contact form, and our team will provide a custom quote.",
      routeTarget: "contact_form" as const
    };
  }

  if (
    normalized.includes("how can i contact support") ||
    normalized.includes("do you have customer support")
  ) {
    return {
      reply:
        "For technical questions or support requests, please fill out our contact form, and our team will get back to you promptly.",
      routeTarget: "contact_form" as const
    };
  }

  if (
    normalized.includes("can i integrate your software with my existing system") ||
    normalized.includes("integration")
  ) {
    return {
      reply:
        "We offer integration options for ERP, POS, and custom SaaS. Please fill out our contact form with your requirements so our team can assist you.",
      routeTarget: "contact_form" as const
    };
  }

  if (
    normalized.includes("who are you") ||
    normalized.includes("about this assistant") ||
    normalized.includes("about this chatbot")
  ) {
    return {
      reply:
        "This is an AI consultant chatbot POC focused on ERP, POS, and custom SaaS service guidance.",
      routeTarget: "answer" as const
    };
  }

  return null;
}
