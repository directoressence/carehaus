import { DEMO_MODE, demoCopy, type DemoContext } from "@/lib/demo";

type Props = {
  context?: DemoContext;
  compact?: boolean;
  className?: string;
};

export default function DemoNotice({ context = "global", compact = false, className = "" }: Props) {
  if (!DEMO_MODE) return null;
  const copy = demoCopy(context);
  return (
    <aside
      className={`demo-notice ${compact ? "demo-notice-compact" : ""} ${className}`}
      aria-label="Demonstration environment notice"
    >
      <span className="demo-notice-mark" aria-hidden>Demo</span>
      <span>
        <strong>{copy.title}.</strong>{" "}
        <span>{copy.body}</span>
      </span>
    </aside>
  );
}
