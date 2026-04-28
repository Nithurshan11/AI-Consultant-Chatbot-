export type Role = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: Role;
  content: string;
};

export type InquiryType = "general_inquiry" | "support_request";
export type RouteTarget = "answer" | "contact_form";

export type ChatApiResponse = {
  reply: string;
  inquiryType: InquiryType;
  routeTarget: RouteTarget;
  grounded: boolean;
  matchedServices: string[];
  contactReason?: string;
  suggestedPrompts: string[];`r`n  showContactCta?: boolean;
};

export type ContactSubmission = {
  name: string;
  email: string;
  company: string;
  details: string;
};

export type ContactApiResponse = {
  ok: boolean;
  message: string;
};
