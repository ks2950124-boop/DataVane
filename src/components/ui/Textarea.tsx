"use client";

import type { KeyboardEvent, TextareaHTMLAttributes } from "react";
import { useTheme } from "@/hooks/context/useTheme";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  indentWithTab?: boolean;
}

export function Textarea({
  indentWithTab = true,
  disabled = false,
  className = "",
  onKeyDown,
  ...props
}: TextareaProps) {
  const { theme } = useTheme();

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (
      event.defaultPrevented ||
      !indentWithTab ||
      event.key !== "Tab" ||
      event.shiftKey
    ) {
      return;
    }

    event.preventDefault();
    const el = event.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const nextValue = `${el.value.slice(0, start)}  ${el.value.slice(end)}`;

    // Use native value setter so React's controlled onChange picks up the update
    const setter = Object.getOwnPropertyDescriptor( // call the react to change the value
      HTMLTextAreaElement.prototype,
      "value"
    )?.set;
    setter?.call(el, nextValue);
    el.dispatchEvent(new Event("input", { bubbles: true }));

    // Restore cursor right after the two inserted spaces
    requestAnimationFrame(() => {
      el.selectionStart = start + 2;
      el.selectionEnd = start + 2;
    });
  };

  const scrollbarClasses =
    "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

  return (
    <textarea
      disabled={disabled}
      spellCheck={false}
      autoCorrect="off"
      autoCapitalize="off"
      onKeyDown={handleKeyDown}
      className={`w-full min-h-27.5 resize-y appearance-none outline-none focus:outline-none rounded-lg p-3 font-mono text-xs leading-relaxed border transition disabled:opacity-45 disabled:cursor-not-allowed placeholder:opacity-50 ${scrollbarClasses} ${theme.inputBg} ${theme.textPrimary} ${theme.borderColor} ${theme.ringColor} ${className}`}
      {...props}
    />
  );
}