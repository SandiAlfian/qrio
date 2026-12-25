import { ReactNode } from "react";

type Props = { children: ReactNode; color?: string; className?: string };

export function Badge({ children, color = "bg-nb-yellow", className = "" }: Props) {
  return <span className={`nb-badge ${color} ${className}`}>{children}</span>;
}
