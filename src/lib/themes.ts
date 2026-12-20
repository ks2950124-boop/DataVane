export type AppearanceMode = "datavane" | "light" | "dark";
export type ExecutionMode = "safe" | "normal";

export interface ThemeStyle {
  pageBg: string;
  ambientGradient: string;
  navGradient: string;
  cardBg: string;
  inputBg: string;
  hoverBg: string;
  borderColor: string;
  textPrimary: string;
  textMuted: string;
  brandGradient: string;
  buttonPrimary: string;
  badgeColor: string;
  ringColor: string;
}

export interface ModeStyle { // the mode: safe | normal
  accentGradient: string;
  softBgGradient: string;
  badgeColor: string;
  borderColor: string;
  runButton: string;
}

export const themeStyles: Record<AppearanceMode, ThemeStyle> = {
  datavane: {
    pageBg: "bg-[#08101E]",
    ambientGradient: "from-[#132952]/35 via-[#08101E] to-[#060B14]",
    navGradient: "from-[#102242]/95 via-[#0B172C]/95 to-[#08101E]/95",
    cardBg: "bg-[#0E1A2F]/90",
    inputBg: "bg-[#091324]",
    hoverBg: "hover:bg-[#152440]",
    borderColor: "border-[#1E3252]",
    textPrimary: "text-slate-100",
    textMuted: "text-slate-400",
    brandGradient: "from-[#2575FC] via-[#15B2E8] to-[#16CBB8]",
    buttonPrimary:
      "bg-gradient-to-r from-[#2575FC] via-[#15B2E8] to-[#16CBB8] text-white hover:brightness-110",
    badgeColor: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    ringColor: "focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400",
  },
  light: {
    pageBg: "bg-slate-50",
    ambientGradient: "from-sky-100/60 via-slate-50 to-white",
    navGradient: "from-sky-50/90 via-white/95 to-teal-50/50",
    cardBg: "bg-white",
    inputBg: "bg-slate-50",
    hoverBg: "hover:bg-slate-100",
    borderColor: "border-slate-200",
    textPrimary: "text-[#132952]",
    textMuted: "text-slate-500",
    brandGradient: "from-[#1D5CE5] via-[#12A8E8] to-[#0FA6A4]",
    buttonPrimary:
      "bg-gradient-to-r from-[#1D5CE5] via-[#12A8E8] to-[#0FA6A4] text-white hover:brightness-105",
    badgeColor: "bg-sky-100 text-sky-700 border-sky-200",
    ringColor: "focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500",
  },
  dark: {
    pageBg: "bg-zinc-950",
    ambientGradient: "from-zinc-900/50 via-zinc-950 to-black",
    navGradient: "from-zinc-900/95 via-zinc-950/95 to-black/95",
    cardBg: "bg-zinc-900",
    inputBg: "bg-zinc-950",
    hoverBg: "hover:bg-zinc-800",
    borderColor: "border-zinc-800",
    textPrimary: "text-zinc-100",
    textMuted: "text-zinc-400",
    brandGradient: "from-blue-500 via-cyan-400 to-teal-400",
    buttonPrimary:
      "bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-500 text-white hover:brightness-110",
    badgeColor: "bg-zinc-800 text-zinc-200 border-zinc-700",
    ringColor: "focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-400",
  },
};

export const executionModeStyles: Record<ExecutionMode, ModeStyle> = {
  safe: {
    accentGradient: "from-emerald-600 via-emerald-500 to-teal-400",
    softBgGradient: "from-emerald-500/15 via-teal-500/5 to-transparent",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    borderColor: "border-emerald-500/40",
    runButton:
      "bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:brightness-110 text-white",
  },
  normal: {
    accentGradient: "from-amber-600 via-amber-500 to-orange-400",
    softBgGradient: "from-amber-500/15 via-orange-500/5 to-transparent",
    badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    borderColor: "border-amber-500/40",
    runButton:
      "bg-gradient-to-r from-amber-600 via-amber-500 to-orange-500 hover:brightness-110 text-white",
  },
};

export const getThemeStyle = (mode: AppearanceMode): ThemeStyle => // fill the mode, then get the theme style
  themeStyles[mode] ?? themeStyles.datavane;

export const getExecutionModeStyle = (mode: ExecutionMode): ModeStyle =>
  executionModeStyles[mode] ?? executionModeStyles.safe;
