"use client";

import { useEffect, useState } from "react";

type Status = "idle" | "copied" | "error";

/** Copies an email address to the clipboard and confirms it in place. */
export function CopyEmailButton({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const id = window.setTimeout(() => setStatus("idle"), 2400);
    return () => window.clearTimeout(id);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  const label =
    status === "copied" ? "Copied" : status === "error" ? "Copy failed" : "Copy email";

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <button
        type="button"
        onClick={copy}
        className="group inline-flex items-center gap-3 rounded-full border border-line bg-surface/60 px-5 py-3 font-mono text-[0.8rem] uppercase tracking-[0.12em] text-fg backdrop-blur-sm transition-colors duration-300 hover:border-accent hover:text-accent"
      >
        <span
          aria-hidden="true"
          className={`inline-block size-1.5 rounded-full transition-colors duration-300 ${
            status === "copied" ? "bg-accent" : "bg-dim group-hover:bg-accent"
          }`}
        />
        {label}
      </button>
      <span className="font-mono text-sm text-muted">{email}</span>
      {/* Announces the result to screen readers. */}
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied"
          ? "Email address copied to clipboard"
          : status === "error"
            ? `Could not copy. The address is ${email}`
            : ""}
      </span>
    </div>
  );
}
