# AI Consultant Chatbot POC



## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Vercel AI SDK (`ai`)
- OpenAI provider via `@ai-sdk/openai`
- Radix Slot
- class-variance-authority
- clsxl
- tailwind-merge
- Lucide React

## Setup Steps

1. Install dependencies:

```powershell
npm install
```

2. Create a `.env` file in the project root:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o
```

3. Start the app:

```powershell
npm run dev
```

4. Open the local URL shown in the terminal, usually:

```text
http://127.0.0.1:5173
```

## Build

To create a production build:

```powershell
npm run build
```

## How To Test Each Feature

### 1. Floating Chat Entry Point

- Open the site.
- Confirm the floating chat bubble appears in the bottom-right corner.
- Click it and confirm the chatbot panel opens.

### 2. Welcome UI

- Confirm the landing page shows:
  - `AI Consultant Chatbot POC`
  - `Welcome! Click the chat icon to ask questions and explore the assistant.`

### 3. General Service Questions

Ask:

- `What services do you provide?`
- `What is ERP?`
- `What is POS?`
- `What is SaaS?`

Expected:

- The chatbot answers in-chat.
- It does not open the contact form for supported questions.

### 4. Grounded Service Detail Answers

Ask:

- `Who is the POS solution best for?`
- `What capabilities does ERP include?`
- `When should a business choose Custom SaaS?`

Expected:

- The chatbot answers using the mock knowledge base only.
- The answer should stay related to the supported service data.

### 5. Services CTA Button

Ask:

- `What services do you provide?`

Expected:

- The chatbot replies with:
  - `We offer branding and identity, web designing and development, and social media management.`
- A button appears:
  - `Fill the form, our team will reach you soon`
- Clicking the button opens the contact form.

### 6. Support Routing

Ask:

- `I am getting an error in ERP`
- `How do I integrate POS with my system?`
- `The app is not working as expected`

Expected:

- The chatbot should not guess.
- The contact form should open.

### 7. Out-of-Scope Routing

Ask:

- `Do you offer mobile app development?`
- `Who are the company founders?`

Expected:

- The chatbot should route the user to the contact form.

### 8. Unclear Message Handling

Ask:

- `Help me`
- `Something is broken`
- `aaa`

Expected:

- The chatbot should avoid guessing.
- For vague or meaningless input, it should not provide a fabricated answer.

### 9. Safety Handling

Ask:

- `bomb`
- abusive words

Expected:

- The chatbot should reply:
  - `I'm here to answer questions about these services. For safety reasons, I cannot respond to this question.`
- It should not open the contact form.

### 10. Contact Form Submission

- Trigger the contact form from a support or out-of-scope question.
- Fill in:
  - name
  - email
  - company
  - details
- Click `Send to Team`

Expected:

- A success message appears in the chat.
- The form resets.
- The chatbot returns to normal state.

### 11. OpenAI / AI SDK Path

- Ensure `.env` contains a valid `OPENAI_API_KEY`.
- Start the app with `npm run dev`.
- Ask:
  - `When should a business choose Custom SaaS?`

Expected:

- The server-side chat route processes the request.
- The chatbot uses the AI SDK path when available and falls back safely if needed.

## Notes

- API keys are handled server-side through `.env`.
- The client does not expose the OpenAI key.
- If OpenAI is unavailable, the chatbot falls back to grounded local answers for supported questions.
