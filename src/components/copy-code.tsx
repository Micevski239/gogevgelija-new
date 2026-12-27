"use client";

import { useState } from "react";
import { CheckIcon } from "./icons";

/** A discount code with a copy button. The code stays selectable when the clipboard is unavailable. */
export default function CopyCode({ code, label, hint, copyLabel, copiedLabel }: { code: string; label: string; hint: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the code can still be selected by hand */
    }
  };
  return (
    <div className="flex flex-col gap-3 rounded-card bg-surface p-5 max-md:order-none!">
      <span className="text-muted">{label}</span>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <strong className="select-all break-all text-xl font-bold leading-none md:text-3xl">{code}</strong>
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 text-base font-bold text-white transition hover:bg-accent-strong max-md:min-w-[8.75rem] md:max-xl:min-w-[9.25rem] max-xl:justify-center max-md:grow max-md:px-4"
        >
          {copied && <CheckIcon size={16} />}
          <span aria-live="polite">{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <span className="text-sm text-muted">{hint}</span>
    </div>
  );
}
