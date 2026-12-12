import React, { useState } from 'react';
import { Languages } from 'lucide-react';

interface ClickableSpanishProps {
  es: string;
  hy: string;
  className?: string;
  hyClassName?: string;
  inline?: boolean;
  showHint?: boolean;
  onReveal?: () => void;
}

export const ClickableSpanish: React.FC<ClickableSpanishProps> = ({
  es,
  hy,
  className = '',
  hyClassName = '',
  inline = false,
  showHint = false,
  onReveal,
}) => {
  const [open, setOpen] = useState(false);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !open;
    setOpen(next);
    if (next && onReveal) onReveal();
  };

  if (inline) {
    return (
      <span className="inline">
        <button
          type="button"
          onClick={handleToggle}
          className={`text-left underline decoration-[#C49A45]/50 decoration-dotted underline-offset-4 hover:decoration-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer ${className}`}
          title="Haz clic para ver la traducción al armenio"
        >
          {es}
        </button>
        {open && (
          <span
            className={`font-hy ml-2 text-[#6B1D2F] bg-[#F3DCE1]/70 px-2 py-0.5 rounded text-[0.92em] font-medium ${hyClassName}`}
          >
            {hy}
          </span>
        )}
      </span>
    );
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleToggle}
        className={`group text-left w-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F] rounded ${className}`}
        aria-expanded={open}
      >
        <span className="group-hover:text-[#6B1D2F] transition-colors">{es}</span>
        {showHint && !open && (
          <span className="inline-flex items-center gap-1 ml-2 text-xs text-[#9B7528] opacity-75 group-hover:opacity-100 align-middle">
            <Languages className="w-3.5 h-3.5" />
          </span>
        )}
      </button>
      {open && (
        <p
          className={`font-hy mt-1.5 text-sm leading-relaxed text-[#6B1D2F] bg-[#F3DCE1]/55 px-3 py-2 rounded-md border border-[#E5C3CB] ${hyClassName}`}
        >
          {hy}
        </p>
      )}
    </div>
  );
};
