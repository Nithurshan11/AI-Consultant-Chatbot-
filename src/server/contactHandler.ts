import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ContactApiResponse, ContactSubmission } from "../lib/chatTypes";

function storageFile() {
  return process.env.CONTACT_SUBMISSIONS_FILE || path.join(process.cwd(), "data", "contact-submissions.json");
}

function clean(input: ContactSubmission): ContactSubmission {
  return {
    name: input.name.trim(),
    email: input.email.trim(),
    company: input.company.trim(),
    details: input.details.trim()
  };
}

export async function submitContactForm(input: ContactSubmission): Promise<ContactApiResponse> {
  const payload = clean(input);

  if (!payload.name || !payload.email || !payload.company || !payload.details) {
    return { ok: false, message: "Please complete all contact form fields." };
  }

  const file = storageFile();
  await mkdir(path.dirname(file), { recursive: true });

  let entries: Array<ContactSubmission & { submittedAt: string }> = [];

  try {
    entries = JSON.parse(await readFile(file, "utf8")) as Array<ContactSubmission & { submittedAt: string }>;
  } catch {
    entries = [];
  }

  entries.push({ ...payload, submittedAt: new Date().toISOString() });
  await writeFile(file, JSON.stringify(entries, null, 2));

  return { ok: true, message: "Contact info has send to our team. They will reach you soon." };
}
