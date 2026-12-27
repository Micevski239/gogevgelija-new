"use client";

import { useId, useState } from "react";

/**
 * A titled block that opens and closes on a phone (the whole title row is the button) and always stands open from `md` up.
 * Its text is in the page either way, and it is open when there is no JavaScript.
 */
export default function Fold({ title, children, startOpen = false, className = "" }: { title: React.ReactNode; children: React.ReactNode; startOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState(startOpen);
  const id = useId();
  return (
    <div data-fold={open ? "open" : "closed"} className={`group/fold ${className}`}>
      <div className="relative flex min-w-0 items-center gap-3 max-md:min-h-12">
        <div id={`${id}t`} className="min-w-0 flex-1">{title}</div>
        <button
          type="button"
          aria-labelledby={`${id}t`}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 text-xl font-medium leading-none after:absolute after:inset-0 md:hidden"
        >
          <span aria-hidden="true" className="group-data-[fold=open]/fold:hidden">+</span>
          <span aria-hidden="true" className="group-data-[fold=closed]/fold:hidden">–</span>
        </button>
      </div>
      <div id={id} className="max-md:group-data-[fold=closed]/fold:[.js_&]:hidden">{children}</div>
    </div>
  );
}
