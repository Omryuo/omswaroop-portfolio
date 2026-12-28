"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import { Button } from "./button";

const states = {
  idle: { label: "Copy", Icon: Copy },
  copied: { label: "Copied", Icon: Check },
  failed: { label: "Copy failed", Icon: AlertCircle },
};

export function CiteBlock({ label, text }: { label: string; text: string }) {
  const [status, setStatus] = useState<keyof typeof states>("idle");
  const { label: buttonLabel, Icon } = states[status];

  useEffect(() => {
    if (status === "idle") return;
    const id = setTimeout(() => setStatus("idle"), 1800);
    return () => clearTimeout(id);
  }, [status]);

  const copy = async () => {
    setStatus("copied"); // optimistic: corrected below if the browser refuses
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setStatus("failed");
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg/60">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-dim">{label}</span>
        <Button
          onClick={copy}
          className={`btn btn-ghost btn-sm -mr-2 ${status === "failed" ? "text-crimson-bright" : "text-violet-bright"}`}
          aria-label={status === "idle" ? `Copy ${label}` : undefined}
        >
          <Icon aria-hidden className="h-3.5 w-3.5" /> <span aria-live="polite">{buttonLabel}</span>
        </Button>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap px-4 py-4 font-mono text-[12.5px] leading-relaxed text-muted">
        {text}
      </pre>
    </div>
  );
}
