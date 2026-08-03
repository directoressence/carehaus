import DemoNotice from "@/components/DemoNotice";

export default function Disclaimer({ className = "" }: { className?: string }) {
  return <DemoNotice context="clinical" className={className} />;
}
