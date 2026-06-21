import React, { useState, useRef, useEffect } from "react";

export interface DropdownItem {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  variant?: "default" | "destructive";
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
}

export const Dropdown: React.FC<DropdownProps> = ({ trigger, items, align = "right" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>

      {isOpen && (
        <div
          className={`absolute z-40 mt-2 w-48 rounded-lg border border-border bg-card text-card-foreground p-1 shadow-lg ring-1 ring-black/5 focus:outline-none transition-all ${
            align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left"
          }`}
          onClick={() => setIsOpen(false)}
        >
          {items.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              className={`flex w-full items-center px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer ${
                item.variant === "destructive"
                  ? "text-destructive hover:bg-destructive/10 hover:text-destructive"
                  : ""
              }`}
            >
              {item.icon && <span className="mr-2 shrink-0">{item.icon}</span>}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
export default Dropdown;
