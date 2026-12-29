import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => (
  <span className="group inline-flex items-center gap-2.5 select-none">
    <img
      src="/logo.png"
      alt="ironboxd logo"
      width={36}
      height={36}
      className="h-9 w-9 shrink-0 object-contain drop-shadow-[0_6px_16px_rgba(255,110,20,0.42)] transition-transform duration-300 group-hover:scale-105"
    />
    {!compact && (
      <span className="font-display text-[19px] font-bold tracking-[-0.03em] text-white lowercase">
        iron<span className="text-accentSoft">boxd</span>
      </span>
    )}
  </span>
);
