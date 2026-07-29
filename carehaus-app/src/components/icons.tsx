// Care Haus brand iconography — thin-line, rounded, drawn on a 24×24 grid.
// All strokes use currentColor so the icon inherits the brand clay tone from its wrapper.
type IconProps = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

// Discreet — a closed lock, privacy by default
export const IconDiscreet = ({ className }: IconProps) => (
  <svg {...base} className={className}><rect x="5" y="10.5" width="14" height="9" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /><circle cx="12" cy="14.5" r="1.1" /><path d="M12 15.6v1.4" /></svg>
);

// No insurance, no surprises — a price tag, cost made plain
export const IconPricing = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M12.6 4.5H6a1.5 1.5 0 0 0-1.5 1.5v6.6a2 2 0 0 0 .6 1.4l6.3 6.3a2 2 0 0 0 2.8 0l5-5a2 2 0 0 0 0-2.8l-6.3-6.3a2 2 0 0 0-1.3-.7Z" /><circle cx="8.6" cy="8.6" r="1.1" /></svg>
);

// Real licensed clinicians — a caduceus-free medical cross within care
export const IconClinician = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M12 20.5s-7-4.2-7-9.3A4.2 4.2 0 0 1 12 8.4a4.2 4.2 0 0 1 7 2.8c0 5.1-7 9.3-7 9.3Z" /><path d="M12 11v4M10 13h4" /></svg>
);

// Virtual or in person — a screen paired with a home, two ways to be seen
export const IconChannels = ({ className }: IconProps) => (
  <svg {...base} className={className}><rect x="3.5" y="5.5" width="11" height="8" rx="1.5" /><path d="M7 17h4M9 13.5V17" /><path d="M14.5 14.5l3-2.6 3 2.6V19a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4.5Z" /></svg>
);

// One portal for everything — layered cards, your whole record in one place
export const IconPortal = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M12 4.5l7.5 3.2-7.5 3.2-7.5-3.2L12 4.5Z" /><path d="M4.5 12l7.5 3.2 7.5-3.2" /><path d="M4.5 16l7.5 3.2 7.5-3.2" /></svg>
);

// Connect — a soft conversation mark
export const IconConnect = ({ className }: IconProps) => (
  <svg {...base} className={className}><path d="M5 16.5l-1.3 3 3.2-1.2A8 8 0 1 0 5 16.5Z" /><path d="M9 11h6M9 14h4" /></svg>
);
