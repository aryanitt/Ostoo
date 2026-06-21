import React from "react";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export const Avatar: React.FC<AvatarProps> = ({
  className = "",
  name,
  src,
  size = "md",
  ...props
}) => {
  const getInitials = (val: string) => {
    if (!val) return "?";
    const parts = val.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const getGradient = (val: string) => {
    const gradients = [
      "bg-gradient-to-br from-violet-500 to-purple-600 text-white",
      "bg-gradient-to-br from-blue-500 to-indigo-600 text-white",
      "bg-gradient-to-br from-emerald-500 to-teal-600 text-white",
      "bg-gradient-to-br from-amber-500 to-orange-600 text-white",
      "bg-gradient-to-br from-rose-500 to-pink-600 text-white",
      "bg-gradient-to-br from-sky-500 to-blue-600 text-white",
      "bg-gradient-to-br from-fuchsia-500 to-pink-600 text-white"
    ];
    if (!val) return gradients[0];
    let sum = 0;
    for (let i = 0; i < val.length; i++) {
      sum += val.charCodeAt(i);
    }
    return gradients[sum % gradients.length];
  };

  const sizes = {
    sm: "h-6 w-6 text-[10px]",
    md: "h-9 w-9 text-xs",
    lg: "h-12 w-12 text-sm",
    xl: "h-16 w-16 text-lg"
  };

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full font-bold uppercase overflow-hidden select-none border border-border/20 shadow-sm ${
        sizes[size]
      } ${src ? "" : getGradient(name)} ${className}`}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.target as HTMLElement).style.display = "none";
          }}
        />
      ) : null}
      {!src && getInitials(name)}
    </div>
  );
};
