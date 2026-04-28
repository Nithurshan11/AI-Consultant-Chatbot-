import { MessageSquareText } from "lucide-react";
import { ChatBot } from "./components/ChatBot";

export function App() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#dbeafe_0%,transparent_30%),radial-gradient(circle_at_85%_15%,#bfdbfe_0%,transparent_22%),linear-gradient(135deg,#eff6ff_0%,#dbeafe_45%,#bfdbfe_100%)] text-slate-900">
      <main className="mx-auto max-w-6xl px-6 py-10 md:py-16">
        <div className="flex items-center gap-3 text-blue-700">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-white/80 ring-1 ring-blue-100">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-blue-600/80">AI Consultant</p>
            <h1 className="text-xl font-semibold text-slate-900">AI Consultant Chatbot POC</h1>
          </div>
        </div>

        <section className="mt-16">
          <div>
            <p className="max-w-3xl text-5xl font-semibold leading-tight text-slate-900 md:text-6xl">AI Consultant Chatbot POC</p>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">Welcome! Click the chat icon to ask questions and explore the assistant.</p>
          </div>
        </section>
      </main>
      <ChatBot />
    </div>
  );
}
