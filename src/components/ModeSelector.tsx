import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Menu,
  Check,
  ChevronDown,
  FileJson,
  Braces,
  List,
  AlignLeft,
  Table,
  ArrowRightLeft,
  FileText,
} from 'lucide-react';

type Mode =
  | 'auto'
  | 'kv'
  | 'kv-strict'
  | 'lines'
  | 'csv'
  | 'tsv'
  | 'antonyms'
  | 'synonyms'
  | 'slang'
  | 'langpack'
  | 'reverse-json'
  | 'path-json'
  | 'json-schema';

interface ModeOption {
  key: Mode;
  icon: typeof List;
  label: string;
  desc: string;
}

const modeOptions: ModeOption[] = [
  { key: 'auto', icon: FileJson, label: 'Auto Detect', desc: 'Deteksi format otomatis' },
  { key: 'kv-strict', icon: Braces, label: 'Strict JSON', desc: 'Semua nilai menjadi string' },
  { key: 'kv', icon: List, label: 'Key : Value', desc: 'Angka otomatis dikonversi' },
  { key: 'lines', icon: AlignLeft, label: 'Baris → Array', desc: 'Setiap baris jadi elemen array' },
  { key: 'csv', icon: Table, label: 'CSV → JSON', desc: 'CSV ke array of objects' },
  { key: 'tsv', icon: Table, label: 'TSV → JSON', desc: 'Tab-separated ke JSON' },
  { key: 'antonyms', icon: ArrowRightLeft, label: 'Antonim → Object', desc: 'Pasangan antonim, huruf kecil' },
  { key: 'synonyms', icon: ArrowRightLeft, label: 'Sinonim → Object', desc: 'Pasangan sinonim ke JSON' },
  { key: 'slang', icon: List, label: 'Bahasa Gaul → JSON', desc: 'Kamus slang ke JSON' },
  { key: 'langpack', icon: FileText, label: 'Language Pack → JSON', desc: 'File terjemahan bahasa' },
  { key: 'reverse-json', icon: ArrowRightLeft, label: 'Reverse JSON', desc: 'Balik key ↔ value' },
  { key: 'path-json', icon: Braces, label: 'Path → Nested JSON', desc: 'Dot notation ke nested' },
  { key: 'json-schema', icon: FileJson, label: 'JSON → Schema', desc: 'Buat JSON Schema Draft-07' },
];

interface ModeSelectorProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

export default function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeOption = modeOptions.find((o) => o.key === mode) ?? modeOptions[0];
  const ActiveIcon = activeOption.icon;

  // ── Close on outside click ─────────────────────────────────
  useEffect(() => {
    if (!open) return;

    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  // ── Close on Escape ────────────────────────────────────────
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  // ── Focus management ───────────────────────────────────────
  useEffect(() => {
    if (open) {
      const activeIdx = modeOptions.findIndex((o) => o.key === mode);
      setFocusIndex(activeIdx >= 0 ? activeIdx : 0);
    }
  }, [open, mode]);

  useEffect(() => {
    if (open && focusIndex >= 0 && itemRefs.current[focusIndex]) {
      itemRefs.current[focusIndex]?.focus();
    }
  }, [open, focusIndex]);

  // ── Keyboard navigation ────────────────────────────────────
  const handleMenuKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setFocusIndex((prev) => (prev + 1) % modeOptions.length);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setFocusIndex((prev) => (prev - 1 + modeOptions.length) % modeOptions.length);
          break;
        case 'Home':
          e.preventDefault();
          setFocusIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setFocusIndex(modeOptions.length - 1);
          break;
        case 'Tab':
          setOpen(false);
          break;
      }
    },
    []
  );

  const handleSelect = (key: Mode) => {
    onModeChange(key);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleToggle = () => {
    setOpen((prev) => !prev);
  };

  const handleButtonKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(true);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* ── Trigger Button ──────────────────────────────────── */}
      <button
        ref={buttonRef}
        onClick={handleToggle}
        onKeyDown={handleButtonKeyDown}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Mode aktif: ${activeOption.label}. Klik untuk memilih mode.`}
        className="flex items-center justify-between w-full sm:w-auto min-w-[260px] gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-slate-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all duration-200"
      >
        <div className="flex items-center gap-2.5">
          <Menu size={18} className="text-slate-400" />
          <div className="w-px h-5 bg-slate-200" />
          <ActiveIcon size={16} className="text-blue-600" />
          <span className="font-semibold text-sm text-slate-800">{activeOption.label}</span>
        </div>
        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* ── Backdrop (mobile) ───────────────────────────────── */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px] sm:hidden"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Dropdown Menu ───────────────────────────────────── */}
      <div
        ref={menuRef}
        role="menu"
        aria-label="Pilih mode konversi"
        onKeyDown={handleMenuKeyDown}
        className={`
          ${open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-[0.97] -translate-y-1 pointer-events-none'}
          transition-all duration-200 ease-out origin-top
          absolute left-0 right-0 sm:right-auto sm:min-w-[320px]
          mt-2 z-50
          bg-white border border-slate-200 rounded-xl shadow-xl
          max-h-[70vh] overflow-y-auto overscroll-contain
          fixed sm:absolute bottom-0 sm:bottom-auto left-0 sm:left-0 right-0 sm:right-auto
          sm:rounded-xl rounded-t-2xl rounded-b-none sm:rounded-b-xl
          sm:max-h-[70vh] max-h-[60vh]
        `}
      >
        {/* Mobile drag handle */}
        <div className="sm:hidden flex justify-center pt-2 pb-1">
          <div className="w-10 h-1 bg-slate-300 rounded-full" />
        </div>

        {/* Menu header */}
        <div className="px-4 py-2.5 border-b border-slate-100">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Pilih Mode Konversi
          </p>
        </div>

        {/* Menu items */}
        <div className="py-1.5">
          {modeOptions.map((option, index) => {
            const Icon = option.icon;
            const isActive = option.key === mode;
            const isFocused = index === focusIndex;

            return (
              <button
                key={option.key}
                ref={(el) => { itemRefs.current[index] = el; }}
                role="menuitem"
                tabIndex={isFocused ? 0 : -1}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => handleSelect(option.key)}
                className={`
                  w-full flex items-center gap-3 px-4 py-2.5 text-left
                  transition-colors duration-150
                  focus:outline-none focus:bg-blue-50
                  ${isActive
                    ? 'bg-blue-50/80 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50'
                  }
                `}
              >
                {/* Check / spacer */}
                <span className="w-5 flex items-center justify-center shrink-0">
                  {isActive && <Check size={14} className="text-blue-600" strokeWidth={3} />}
                </span>

                {/* Icon */}
                <span
                  className={`p-1.5 rounded-lg shrink-0 ${
                    isActive ? 'bg-blue-100' : 'bg-slate-100'
                  }`}
                >
                  <Icon
                    size={14}
                    className={isActive ? 'text-blue-600' : 'text-slate-500'}
                  />
                </span>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <span
                    className={`block text-sm leading-tight ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {option.label}
                  </span>
                  <span className="block text-[11px] text-slate-400 leading-tight mt-0.5 truncate">
                    {option.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
