import knowledgeBase from "../data/techloom-knowledge.json";
import { normalizeText } from "./knowledgeBase";

type ServiceRecord = (typeof knowledgeBase.services)[number];

export function buildContextualAnswer(message: string, services: ServiceRecord[]) {
  if (!services.length) return null;

  const normalized = normalizeText(message);

  return services.map((service) => {
    if (normalized.includes("best for") || normalized.includes("who is") || normalized.includes("when should") || normalized.includes("when to choose")) {
      return `${service.name} is best for ${service.bestFor.join(", ")}.`;
    }

    if (normalized.includes("capabilities") || normalized.includes("features") || normalized.includes("include")) {
      return `${service.name} includes ${service.capabilities.join(", ")}.`;
    }

    if (normalized.includes("delivery model") || normalized.includes("how is it delivered")) {
      return `${service.name} is delivered through ${service.deliveryModel}`;
    }

    return `${service.name}: ${service.shortDescription}`;
  }).join(" ");
}
