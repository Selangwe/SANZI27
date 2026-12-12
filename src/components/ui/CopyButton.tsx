"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

/**
 * Copies a short string — a mobile-money number, an account reference.
 *
 * Two routes, because the first is not always there on a phone: the Clipboard
 * API needs a secure context (a number typed into the browser as plain http,
 * or a page opened inside an in-app browser, may not have one). The fallback
 * is the old execCommand route, written the long way round that iOS Safari
 * insists on: a focusable, contentEditable textarea, selected by range *and*
 * by setSelectionRange, at 16px so focusing it cannot zoom the page.
 */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.contentEditable = "true";
      // Pinned to the top-left and invisible, so nothing scrolls or flashes
      ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px";
      document.body.appendChild(ta);

      const range = document.createRange();
      range.selectNodeContents(ta);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      ta.setSelectionRange(0, text.length);

      const ok = document.execCommand("copy");
      selection?.removeAllRanges();
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  return (
    <span className="inline-flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={async () => {
          const ok = await copyText(text);
          setState(ok ? "copied" : "failed");
          // Long enough to read on a phone, short enough not to stick
          setTimeout(() => setState("idle"), ok ? 2000 : 5000);
        }}
        className="btn btn-solid min-w-28 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <span className="inline-flex items-center gap-2">
              {state === "copied" ? <Check size={14} weight="light" /> : <Copy size={14} weight="light" />}
              {state === "copied" ? "Copied" : state === "failed" ? "Press & hold" : label}
            </span>
          </motion.span>
        </AnimatePresence>
      </button>

      {/* Spoken, and shown only when the copy did not take — on a phone the
          number itself is selectable, so a long press still works. */}
      <span role="status" aria-live="polite" className={state === "failed" ? "text-xs text-wax" : "sr-only"}>
        {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy — press and hold the number instead." : ""}
      </span>
    </span>
  );
}
