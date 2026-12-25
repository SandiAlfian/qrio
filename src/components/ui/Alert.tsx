import { ReactNode } from "react";

type Props = { children: ReactNode; variant?: "error" | "success" | "info"; className?: string };

const styles = {
  error: "bg-red-100 text-red-900",
  success: "bg-nb-green text-nb-ink",
  info: "bg-nb-blue text-nb-ink",
};

export function Alert({ children, variant = "info", className = "" }: Props) {
  return (
    <div role={variant === "error" ? "alert" : "status"} className={`nb-card p-4 font-bold ${styles[variant]} ${className}`}>
      {children}
    </div>
  );
}
