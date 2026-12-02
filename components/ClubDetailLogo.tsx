'use client';

import React, { useState } from 'react';

export default function ClubDetailLogo({
  logo,
  code,
  name,
}: {
  logo?: string;
  code: string;
  name: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (logo && !hasError) {
    return (
      <div className="relative w-full h-full flex items-center justify-center group">
        <div
          aria-hidden="true"
          className="absolute inset-2 rounded-full bg-cyan-400/15 blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        />
        <img
          src={logo}
          alt={name}
          onError={() => setHasError(true)}
          className="relative z-10 w-full h-full object-contain drop-shadow-[0_8px_16px_rgba(6,182,212,0.24)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center group select-none">
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full bg-blue-500/15 blur-xl pointer-events-none"
      />
      <span className="relative z-10 text-xl sm:text-2xl font-black tracking-wider bg-gradient-to-br from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
        {code}
      </span>
    </div>
  );
}