import { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "accent" | "white" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-nb-purple text-nb-ink",
  secondary: "bg-nb-blue text-nb-ink",
  accent: "bg-nb-yellow text-nb-ink",
  white: "bg-white text-nb-ink",
  danger: "bg-nb-red text-nb-ink",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-2 text-sm rounded-lg",
  md: "px-5 py-3 text-base rounded-xl",
  lg: "px-7 py-4 text-lg rounded-xl",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

export function Button({ variant = "primary", size = "md", className = "", children, ...props }: Props) {
  return (
    <button className={`nb-btn ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}
