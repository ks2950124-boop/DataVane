"use client";

import { useRef, useState, type InputHTMLAttributes } from "react";
import { ChevronDown, ChevronUp, Eye, EyeOff } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  mono?: boolean;
}

export function Input({
  mono = false,
  type = "text",
  disabled = false,
  className = "",
  ...props
}: InputProps) {
  const { theme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isPassword = type === "password";
  const isNumber = type === "number";
  const resolvedType = isPassword && showPassword ? "text" : type;

  const baseClasses = `w-full appearance-none outline-none focus:outline-none rounded-lg px-3 py-2 text-sm border transition disabled:opacity-45 disabled:cursor-not-allowed ${theme.inputBg} ${theme.textPrimary} ${theme.borderColor} ${theme.ringColor} placeholder:opacity-50`;
  const monoClasses = mono ? "font-mono text-xs" : "";
  // Hide native browser number spinners (ugly white box in dark mode)
  const numberClasses = isNumber
    ? "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none pr-9"
    : "";
  const passwordPadding = isPassword ? "pr-10" : "";

  const handleStep = (direction: "up" | "down") => {
    const el = inputRef.current;
    if (!el || disabled) return;

    const before = el.value;
    if (direction === "up") el.stepUp();
    else el.stepDown();

    if (el.value !== before) {
      // Trigger React's controlled onChange by invoking the native value setter
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
      )?.set; // take the value set
      setter?.call(el, el.value);
      el.dispatchEvent(new Event("input", { bubbles: true })); // call react to change the state
    }
  };

  if (!isPassword && !isNumber) {
    return (
      <input
        type={resolvedType}
        disabled={disabled}
        className={`${baseClasses} ${monoClasses} ${className}`}
        {...props}
      />
    );
  }

  const numericValue =
    isNumber && props.value !== undefined && props.value !== ""
      ? Number(props.value)
      : null;
  const minVal = props.min !== undefined ? Number(props.min) : null;
  const maxVal = props.max !== undefined ? Number(props.max) : null;
  const atMin = numericValue !== null && minVal !== null && numericValue <= minVal;
  const atMax = numericValue !== null && maxVal !== null && numericValue >= maxVal;

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        type={resolvedType}
        disabled={disabled}
        className={`${baseClasses} ${monoClasses} ${numberClasses} ${passwordPadding} ${className}`}
        {...props}
      />

      {isPassword && (
        <button
          type="button"
          disabled={disabled}
          aria-label={showPassword ? "Hide value" : "Show value"}
          onClick={() => setShowPassword((prev) => !prev)}
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded outline-none focus:outline-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition ${theme.textMuted} ${theme.hoverBg}`}
        >
          {showPassword ? (
            <EyeOff className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <Eye className="w-4 h-4" strokeWidth={1.75} />
          )}
        </button>
      )}

      {isNumber && (
        <div
          className={`absolute right-1 top-1 bottom-1 flex flex-col w-6 rounded-md overflow-hidden border-l ${theme.borderColor}`}
        >
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled || atMax}
            aria-label="Increase value"
            onClick={() => handleStep("up")}
            className={`flex-1 flex items-center justify-center outline-none cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition ${theme.textMuted} ${theme.hoverBg}`}
          >
            <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled || atMin}
            aria-label="Decrease value"
            onClick={() => handleStep("down")}
            className={`flex-1 flex items-center justify-center outline-none cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition border-t ${theme.borderColor} ${theme.textMuted} ${theme.hoverBg}`}
          >
            <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </div>
  );
}