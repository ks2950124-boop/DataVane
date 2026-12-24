import { Database } from "lucide-react";
import { siSupabase, siPostgresql, siMysql, siNeon } from "simple-icons";

export type DbBrand = "supabase" | "neon" | "postgresql" | "mysql";

interface DbBrandIconProps {
  brand: DbBrand;
  size?: number;
  colored?: boolean;
  className?: string;
}

const BRAND_ICONS: Partial<Record<DbBrand, { path: string; hex: string }>> = {
  supabase: siSupabase,
  postgresql: siPostgresql,
  mysql: siMysql,
  neon: siNeon,
};

export function DbBrandIcon({
  brand,
  size = 16,
  colored = true,
  className = "",
}: DbBrandIconProps) {
  const icon = BRAND_ICONS[brand];

  if (!icon) {
    return (
      <Database
        width={size}
        height={size}
        strokeWidth={1.75}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={colored ? `#${icon.hex}` : "currentColor"}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  );
}