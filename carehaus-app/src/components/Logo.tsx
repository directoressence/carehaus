"use client";

import { useState } from "react";

type Props = {
  variant?: "ink" | "cream";
  className?: string;
  compact?: boolean;
  priority?: boolean;
  size?: "default" | "header" | "hero";
  placement?: "header" | "hero" | "footer" | "patient" | "staff" | "system";
  decorative?: boolean;
};

const APPROVED_LOGO = "/brand/care-haus-logo-primary.png";

export default function Logo({
  variant = "ink",
  className = "",
  compact = false,
  priority = false,
  size = "default",
  placement,
  decorative = false,
}: Props) {
  const [failed, setFailed] = useState(false);
  const resolvedClassName = className || (size === "default" ? "h-8" : "");
  return (
    <span
      className={`brand-logo ${size === "default" ? "" : `brand-logo-size-${size}`} ${variant === "cream" ? "brand-logo-on-dark" : ""} ${compact ? "brand-logo-compact" : ""} ${resolvedClassName}`}
      data-care-haus-logo="approved"
      data-logo-source="Logo final 1.png"
      data-logo-placement={placement}
      aria-hidden={decorative || undefined}
    >
      {failed ? (
        <span className="brand-logo-fallback" role={decorative ? undefined : "img"} aria-label={decorative ? undefined : "Care Haus"}>Care Haus</span>
      ) : (
        // A plain img preserves the approved raster exactly and provides a
        // controlled load-failure fallback. Intrinsic dimensions prevent CLS.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={APPROVED_LOGO}
          alt={decorative ? "" : "Care Haus"}
          width={1280}
          height={320}
          draggable={false}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
