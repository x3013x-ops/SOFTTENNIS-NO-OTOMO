import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "yellow";
  fullWidth?: boolean;
};

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-app-accent text-white",
  secondary: "bg-white/10 text-app-text",
  danger: "bg-red-600/90 text-white",
  ghost: "bg-transparent text-app-text-muted",
  yellow: "bg-yellow-400 text-black font-bold",
};

export function Button({
  variant = "primary",
  fullWidth,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={[
        "rounded-xl px-4 py-3 text-sm font-semibold transition-opacity active:opacity-80 disabled:opacity-40",
        variants[variant],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
