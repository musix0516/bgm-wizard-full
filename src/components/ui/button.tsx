import * as React from "react";
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" | "ghost" };
export const Button: React.FC<Props> = ({ className = "", variant="default", ...rest }) => {
  const base = "px-3 py-2 rounded-xl text-sm transition border inline-flex items-center justify-center";
  const styles =
    variant === "outline" ? "bg-transparent border-gray-300 hover:bg-accent" :
    variant === "ghost" ? "bg-transparent border-transparent hover:bg-accent" :
    "bg-primary text-primary-foreground border-primary hover:opacity-90";
  return <button className={`${base} ${styles} ${className}`} {...rest} />;
};
export default Button;
