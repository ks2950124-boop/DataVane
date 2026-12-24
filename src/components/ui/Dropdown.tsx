"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check, ChevronDown, Lock } from "lucide-react";
import { useTheme } from "@/hooks/context/useTheme";

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  icon?: ReactNode;
  locked?: boolean;
  badge?: string;
}

interface DropdownProps<T extends string = string> {
  options: readonly DropdownOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  mono?: boolean;
  emptyText?: string;
  className?: string;
  ariaLabel?: string;
  align?: "left" | "right";
}

export function Dropdown<T extends string = string>({ // T must be the one kind of string
  options,
  value,
  onChange,
  placeholder = "Select an option",
  disabled = false,
  mono = false,
  emptyText = "No options available",
  className = "",
  ariaLabel,
  align = "left"
}: DropdownProps<T>) {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) ?? null;

  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        close();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, close]);

  const handleSelect = (option: DropdownOption<T>) => {
    if (option.locked) return;
    onChange(option.value);
    close();
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm border outline-none focus:outline-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition ${theme.inputBg} ${theme.textPrimary} ${theme.borderColor} ${theme.ringColor}`}
      >
        <span
          className={`flex items-center gap-2 min-w-0 truncate ${mono ? "font-mono text-xs" : ""
            } ${selectedOption ? theme.textPrimary : theme.textMuted}`}
        >
          {selectedOption?.icon && (
            <span className="shrink-0">{selectedOption.icon}</span>
          )}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>

        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${theme.textMuted} ${isOpen ? "rotate-180" : ""
            }`}
          strokeWidth={1.75}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={`absolute z-50 mt-1.5 min-w-full w-max max-w-xs max-h-60 overflow-y-auto rounded-lg border p-1 shadow-xl scrollbar-width:thin [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-500/30 ${align === "right" ? "right-0" : "left-0"
            } ${theme.cardBg} ${theme.borderColor}`}>
          {options.length === 0 ? (
            <div
              className={`px-3 py-2 text-xs text-center ${theme.textMuted}`}
            >
              {emptyText}
            </div>
          ) : (
            options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.locked}
                  onClick={() => handleSelect(opt)}
                  className={`w-full flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm outline-none focus:outline-none transition ${opt.locked
                    ? "opacity-50 cursor-not-allowed"
                    : `cursor-pointer ${isSelected
                      ? `${theme.badgeColor} border`
                      : `${theme.textPrimary} ${theme.hoverBg} border border-transparent`
                    }`
                    }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {opt.icon && (
                      <span className="shrink-0">{opt.icon}</span>
                    )}
                    <span className="flex flex-col min-w-0">
                      <span
                        className={`truncate ${mono ? "font-mono text-xs" : ""
                          }`}
                      >
                        {opt.label}
                      </span>
                      {opt.description && (
                        <span
                          className={`truncate text-xs ${theme.textMuted}`}
                        >
                          {opt.description}
                        </span>
                      )}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0">
                    {opt.locked ? (
                      <>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-medium border ${theme.borderColor} ${theme.textMuted}`}
                        >
                          {opt.badge ?? "Soon"}
                        </span>
                        <Lock
                          className={`w-3.5 h-3.5 ${theme.textMuted}`}
                          strokeWidth={1.75}
                        />
                      </>
                    ) : (
                      isSelected && (
                        <Check
                          className="w-4 h-4 shrink-0"
                          strokeWidth={1.75}
                        />
                      )
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}