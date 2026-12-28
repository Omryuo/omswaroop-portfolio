"use client";

import { useState } from "react";
import { Send, Check, AlertCircle, Mail } from "lucide-react";
import { site } from "@/lib/site";
import { Button } from "./button";

// "sending" already shows the confirmation (optimistic); a failure brings the form back, still filled in.
type Status = "idle" | "sending" | "sent" | "mail-app" | "error";

const confirmation = {
  sending: { title: "Thanks — message on its way.", note: "Sending…" },
  sent: { title: "Thanks — message on its way.", note: "Delivered. I'll get back to you soon." },
  "mail-app": { title: "Finish in your email app.", note: "Your message is drafted there — press send to deliver it." },
};

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_ID;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus("error");
      setError("Please fill in every field.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setError("That email address doesn't look right.");
      return;
    }

    // No backend configured → fall back to the visitor's email client.
    if (!formspreeId) {
      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
      setStatus("mail-app");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message }),
        // The visitor may leave once they see the confirmation; let the request finish anyway.
        // Browsers cap keepalive bodies at 64 KB.
        keepalive: message.length < 15_000,
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      setMessage("");
    } catch {
      setStatus("error");
      setError("Something went wrong sending that. Please email me directly.");
    }
  };

  if (status === "sending" || status === "sent" || status === "mail-app") {
    const { title, note } = confirmation[status];
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-line bg-bg/50 p-10 text-center"
      >
        <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-crimson to-violet text-white">
          {status === "mail-app" ? <Mail className="h-6 w-6" /> : <Check className="h-6 w-6" />}
        </span>
        <p className="font-display text-lg font-semibold">{title}</p>
        <p className="font-mono text-xs text-muted">{note}</p>
        {status !== "sending" && (
          <Button onClick={() => setStatus("idle")} className="btn btn-ghost btn-sm mt-2">
            {status === "mail-app" ? "Back to form" : "Send another"}
          </Button>
        )}
      </div>
    );
  }

  const fieldClass =
    "w-full rounded-lg border border-line2 bg-bg/50 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-dim focus:border-violet-bright";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input
        className={fieldClass}
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label="Your name"
      />
      <input
        className={fieldClass}
        placeholder="Your email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label="Your email"
      />
      <textarea
        className={`${fieldClass} min-h-[120px] resize-y`}
        placeholder="What's on your mind?"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        aria-label="Your message"
      />
      {status === "error" && (
        <div role="alert" className="flex items-center gap-2 font-mono text-xs text-crimson-bright">
          <AlertCircle className="h-3.5 w-3.5" /> {error}
        </div>
      )}
      <Button type="submit" className="btn btn-primary">
        Send message
        <Send aria-hidden className="h-4 w-4" />
      </Button>
    </form>
  );
}
