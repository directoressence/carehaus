"use client";

import { useState } from "react";

type Props = {
  variant?: "ink" | "cream";
  className?: string;
  compact?: boolean;
  priority?: boolean;
};

const APPROVED_LOGO = "/brand/care-haus-logo-primary.png";

export default function Logo({ variant = "ink", className = "h-8", compact = false, priority = false }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={`brand-logo ${variant === "cream" ? "brand-logo-on-dark" : ""} ${compact ? "brand-logo-compact" : ""} ${className}`}
      data-care-haus-logo="approved"
      data-logo-source="Logo final 1.png"
    >
      {failed ? (
        <span className="brand-logo-fallback" role="img" aria-label="Care Haus">Care Haus</span>
      ) : (
        // A plain img preserves the approved raster exactly and provides a
        // controlled load-failure fallback. Intrinsic dimensions prevent CLS.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={APPROVED_LOGO}
          alt="Care Haus"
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
