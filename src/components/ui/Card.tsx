import { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  color?: string;
  hover?: boolean;
};

export function Card({ children, className = "", color = "bg-white", hover = false }: Props) {
  return (
    <div className={`nb-card ${color} ${hover ? "nb-card-hover cursor-pointer" : ""} ${className}`}>
      {children}
    </div>
  );
}
