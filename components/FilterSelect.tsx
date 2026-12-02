'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Filter, Search } from 'lucide-react';

export interface FilterOption {
  label: string;
  value: string;
  badge?: string | number;
}

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: (string | FilterOption)[];
  placeholder?: string;
  icon?: React.ReactNode;
  searchable?: boolean;
  className?: string;
}

export const FilterSelect: React.FC<FilterSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Pilih filter...',
  icon,
  searchable,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedOptions: FilterOption[] = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string' ? { label: opt, value: opt } : opt
      ),
    [options]
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);
  const showSearch = searchable ?? normalizedOptions.length > 8;

  const filteredOptions = useMemo(() => {
    if (!showSearch || !query.trim()) return normalizedOptions;
    const q = query.toLowerCase();
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q)
    );
  }, [normalizedOptions, query, showSearch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setQuery('');
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Tombol Pemicu Dropdown */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className={`group w-full h-11 px-4 rounded-xl bg-gradient-to-b from-[#131929] to-[#0E1320] border text-left text-xs sm:text-sm font-semibold flex items-center justify-between gap-2.5 transition-all duration-200 cursor-pointer ${
          isOpen
            ? 'border-cyan-400/60 ring-2 ring-cyan-400/15 text-white shadow-lg shadow-cyan-500/10'
            : 'border-white/[0.08] text-slate-200 hover:border-cyan-400/40 hover:bg-[#161D30]'
        }`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          {icon !== undefined ? (
            icon
          ) : (
            <Filter
              className={`w-3.5 h-3.5 transition-colors ${
                isOpen
                  ? 'text-cyan-400'
                  : 'text-slate-400 group-hover:text-cyan-300'
              }`}
            />
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-cyan-300' : ''
            }`}
          />
        </div>
      </button>

      {/* Panel Daftar Pilihan */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 z-50 min-w-[220px] rounded-2xl bg-[#111726]/95 backdrop-blur-xl border border-cyan-400/30 shadow-[0_20px_50px_rgba(0,0,0,0.75)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Garis Aksentuasi Atas */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-400/85 via-blue-500/50 to-transparent"
          />

          {/* Kolom Pencarian Cepat (otomatis aktif jika pilihan > 8, seperti daftar 18 klub) */}
          {showSearch && (
            <div className="p-2 border-b border-white/[0.07] bg-[#0B0F19]/60">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari pilihan..."
                  autoFocus
                  className="w-full bg-[#0F1420] border border-white/[0.08] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
                />
              </div>
            </div>
          )}

          {/* Daftar Opsi */}
          <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                      setQuery('');
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer text-left ${
                      isSelected
                        ? 'bg-gradient-to-r from-blue-600/25 via-cyan-500/20 to-transparent border border-cyan-400/35 text-cyan-200 font-bold shadow-sm'
                        : 'border border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white font-medium'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>

                    <div className="flex items-center gap-2 shrink-0">
                      {opt.badge !== undefined && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0B0F19] border border-white/[0.07] text-slate-400">
                          {opt.badge}
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <p className="text-center text-xs text-slate-500 py-4">
                Pilihan tidak ditemukan
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterSelect;