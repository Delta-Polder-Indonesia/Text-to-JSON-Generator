import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Download,
  Copy,
  FileJson,
  ArrowRightLeft,
  Check,
  FileText,
  Heart,
  X,
  Info,
} from 'lucide-react';
import {
  splitNonEmptyLines,
  parseKeyValue,
  parseKeyValueStrict,
  parseCommaPair,
  parseDelimitedTable,
  parsePathNotation,
  reverseJsonObject,
  inferJsonSchema,
  detectAutoFormat,
} from './parsers';
import ModeSelector from './components/ModeSelector';

// ─── Types & Constants ─────────────────────────────────────────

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

const placeholders: Record<Mode, string> = {
  auto: 'user.name=Budi\nuser.age=20\nuser.address.city=Bandung',
  kv: 'nama: Budi\numur: 25\nkota: Medan\npekerjaan: Developer',
  'kv-strict': 'nama = Budi\numur = 20\nkota = Jakarta\npekerjaan = Mahasiswa',
  lines: 'apel\njeruk\nmangga\ndurian\nrambutan',
  csv: 'nama,umur,aktif\nBudi,25,true\nSiti,23,false\nAndi,28,true',
  tsv: 'nama\tumur\tkota\nBudi\t25\tMedan\nSiti\t23\tJakarta\nAndi\t28\tBandung',
  antonyms: 'cepat,lambat\npanas,dingin\nbesar,kecil',
  synonyms: 'indah,elok\ncerdas,pintar\nbahagia,gembira',
  slang: 'gws = semoga lekas sembuh\npdkt = pendekatan\nbucin = budak cinta',
  langpack: 'hello = halo\ngoodbye = selamat tinggal\nthank you = terima kasih',
  'reverse-json': '{\n  "hello": "halo",\n  "goodbye": "selamat tinggal"\n}',
  'path-json': 'user.name=Budi\nuser.age=20\nuser.address.city=Bandung',
  'json-schema':
    '{\n  "user": {\n    "name": "Budi",\n    "age": 20,\n    "active": true\n  }\n}',
};

const modeLabels: Record<Mode, string> = {
  auto: 'Auto Detect → JSON',
  kv: 'Key-Value → Object',
  'kv-strict': 'Strict KV → JSON Object',
  lines: 'Lines → Array',
  csv: 'CSV → Array of Objects',
  tsv: 'TSV → Array of Objects',
  antonyms: 'Antonyms → Object',
  synonyms: 'Synonyms → Object',
  slang: 'Slang → JSON Dictionary',
  langpack: 'Language Pack → JSON',
  'reverse-json': 'Reverse JSON → Object',
  'path-json': 'Path Notation → Nested JSON',
  'json-schema': 'JSON → JSON Schema Draft-07',
};

const modeDescriptions: Record<Mode, string> = {
  auto: 'Analisis data otomatis dengan prioritas: JSON, CSV, TSV, Key=Value, daftar kata, kamus, lalu pasangan antonim/sinonim.',
  kv: 'Satu pasangan per baris. Pemisah ":" atau "=". Angka otomatis dikonversi ke number.',
  'kv-strict':
    'Satu pasangan per baris. Pemisah ":" atau "=". Semua nilai menjadi string (double quote).',
  lines:
    'Setiap baris menjadi elemen array. Baris kosong diabaikan. Urutan data dipertahankan.',
  csv: 'Baris pertama = header. Baris berikutnya = object. Angka dan boolean otomatis dideteksi.',
  tsv: 'Baris pertama = header. Kolom dipisahkan TAB. Setiap baris berikutnya menjadi object.',
  antonyms:
    'Setiap baris berformat kata1,kata2. Kata pertama menjadi key, kata kedua menjadi value, dan semuanya diubah ke huruf kecil.',
  synonyms:
    'Setiap baris berformat kata1,kata2. Kata pertama menjadi key dan kata kedua menjadi value.',
  slang:
    'Setiap baris berformat slang = arti. Kata slang menjadi key dan arti menjadi value.',
  langpack:
    'Setiap baris berformat teks sumber = terjemahan. Teks sumber menjadi key dan terjemahan menjadi value.',
  'reverse-json':
    'Tempel JSON object yang valid. Value lama akan menjadi key baru, dan key lama akan menjadi value baru.',
  'path-json':
    'Setiap baris berformat path=value. Gunakan titik (.) sebagai pemisah level untuk membentuk nested JSON.',
  'json-schema':
    'Tempel data JSON yang valid. Aplikasi akan membuat JSON Schema Draft-07 dan mendeteksi tipe data secara otomatis.',
};

// ─── Converter ──────────────────────────────────────────────────

const convertText = (
  text: string,
  mode: Mode
): { result: unknown; detected: string } => {
  let detected = '';

  switch (mode) {
    case 'auto': {
      const auto = detectAutoFormat(text);
      return { result: auto.result, detected: auto.detected };
    }
    case 'lines':
      return { result: splitNonEmptyLines(text), detected };
    case 'kv':
      return { result: parseKeyValue(text, true), detected };
    case 'kv-strict':
      return { result: parseKeyValueStrict(text), detected };
    case 'csv':
      return { result: parseDelimitedTable(text, ',', true), detected };
    case 'tsv':
      return { result: parseDelimitedTable(text, '\t', false), detected };
    case 'antonyms':
      return { result: parseCommaPair(text, true), detected };
    case 'synonyms':
      return { result: parseCommaPair(text, false), detected };
    case 'slang':
    case 'langpack':
      return { result: parseKeyValue(text, false), detected };
    case 'reverse-json':
      return { result: reverseJsonObject(text), detected };
    case 'path-json':
      return { result: parsePathNotation(text), detected };
    case 'json-schema': {
      const parsed: unknown = JSON.parse(text);
      return {
        result: {
          $schema: 'http://json-schema.org/draft-07/schema#',
          ...inferJsonSchema(parsed),
        },
        detected,
      };
    }
    default:
      return { result: splitNonEmptyLines(text), detected };
  }
};

// ─── App Component ──────────────────────────────────────────────

export default function App() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [mode, setMode] = useState<Mode>('kv-strict');
  const [copied, setCopied] = useState(false);
  const [lineCount, setLineCount] = useState(0);
  const [jsonValid, setJsonValid] = useState<boolean | null>(null);
  const [detectedFormat, setDetectedFormat] = useState('');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Conversion ──────────────────────────────────────────────
  const convert = useCallback(() => {
    if (!inputText.trim()) {
      setOutputText('');
      setLineCount(0);
      setJsonValid(null);
      setDetectedFormat('');
      return;
    }

    try {
      const text = inputText.trim();
      setLineCount(splitNonEmptyLines(text).length);

      const { result, detected } = convertText(text, mode);
      setDetectedFormat(detected);

      const jsonStr = JSON.stringify(result, null, 2);
      setOutputText(jsonStr);

      try {
        JSON.parse(jsonStr);
        setJsonValid(true);
      } catch {
        setJsonValid(false);
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      setOutputText(`// Error: ${msg}`);
      setJsonValid(false);
      setDetectedFormat('');
    }
  }, [inputText, mode]);

  useEffect(() => {
    convert();
  }, [convert]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // ─── Actions ─────────────────────────────────────────────────
  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard
      .writeText(outputText)
      .then(() => {
        setCopied(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  const handleDownload = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'output.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    if (!inputText) {
      setInputText(placeholders[newMode]);
    }
  };

  const outputDisplay =
    outputText || '{\n  // Hasil JSON akan muncul di sini...\n}';

  const outputSize = outputText
    ? new Blob([outputText]).size.toLocaleString()
    : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 flex flex-col font-sans text-slate-800">
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* ── Header ──────────────────────────────────────── */}
          <header className="flex items-center justify-between pb-4 border-b border-slate-200/80">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl text-white shadow-lg shadow-blue-200/60">
                <FileJson size={28} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                  Generator Teks ke JSON
                </h1>
                <p className="text-slate-500 text-sm md:text-base">
                  Ubah teks mentah menjadi format JSON yang terstruktur.
                </p>
              </div>
            </div>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center space-x-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>
              <span>GitHub</span>
            </a>
          </header>

          {/* ── Mode Selector Dropdown ───────────────────────── */}
          <ModeSelector mode={mode} onModeChange={handleModeChange} />

          {/* ── Status Bar ──────────────────────────────────── */}
          {inputText && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 bg-white/70 backdrop-blur-sm px-4 py-2.5 rounded-lg border border-slate-200/60">
              <span>
                📝 <strong>{lineCount}</strong> baris
              </span>
              <span className="text-slate-200">|</span>
              <span>
                📦{' '}
                <strong>
                  {mode === 'auto' && detectedFormat
                    ? `Auto Detect → ${detectedFormat}`
                    : modeLabels[mode]}
                </strong>
              </span>
              <span className="text-slate-200">|</span>
              <span>
                💾 <strong>{outputSize} bytes</strong>
              </span>
              {jsonValid !== null && (
                <>
                  <span className="text-slate-200">|</span>
                  {jsonValid ? (
                    <span className="flex items-center space-x-1 text-emerald-600 font-semibold">
                      <Check size={12} />
                      <span>Valid JSON</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-1 text-red-500 font-semibold">
                      <X size={12} />
                      <span>Invalid</span>
                    </span>
                  )}
                </>
              )}
            </div>
          )}

          {/* ── Editor Area ─────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start relative">
            {/* Input */}
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                  <FileText size={16} className="text-blue-500" />
                  <span>Teks Masukan</span>
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setInputText(placeholders[mode])}
                    className="text-xs text-blue-500 hover:text-blue-700 transition-colors font-medium"
                  >
                    Contoh
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={() => setInputText('')}
                    className="text-xs text-slate-400 hover:text-red-500 transition-colors font-medium"
                  >
                    Bersihkan
                  </button>
                </div>
              </div>
              <textarea
                className="w-full h-96 p-4 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 outline-none resize-none font-mono text-sm leading-relaxed transition-shadow"
                placeholder={placeholders[mode]}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                spellCheck={false}
              />
              <div className="flex items-start space-x-2 text-xs text-slate-500 bg-slate-50 px-3 py-2.5 rounded-lg border border-slate-100">
                <Info size={14} className="mt-0.5 shrink-0 text-slate-400" />
                <span>{modeDescriptions[mode]}</span>
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center w-10 h-10 bg-white border border-slate-200 rounded-full shadow-lg z-10 text-blue-500">
              <ArrowRightLeft size={18} />
            </div>

            {/* Output */}
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                  <FileJson size={16} className="text-emerald-500" />
                  <span>Hasil JSON</span>
                </label>
                <div className="flex space-x-2">
                  <button
                    onClick={handleCopy}
                    disabled={!outputText}
                    className={`flex items-center space-x-1.5 text-xs px-3 py-1.5 rounded-lg transition-all duration-200 font-medium ${
                      copied
                        ? 'bg-green-100 text-green-700 ring-1 ring-green-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed'
                    }`}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? 'Tersalin!' : 'Salin'}</span>
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={!outputText}
                    className="flex items-center space-x-1.5 text-xs px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-medium"
                  >
                    <Download size={14} />
                    <span>Unduh .json</span>
                  </button>
                </div>
              </div>

              <div className="relative h-96">
                <textarea
                  readOnly
                  className="w-full h-full p-4 bg-slate-900 text-emerald-400 border border-slate-700/50 rounded-xl shadow-inner focus:outline-none resize-none font-mono text-sm leading-relaxed selection:bg-emerald-800/50"
                  value={outputDisplay}
                  spellCheck={false}
                />
                {outputText && (
                  <div className="absolute top-3 right-3 flex items-center space-x-1.5">
                    {jsonValid && (
                      <div className="flex items-center space-x-1 px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] rounded-md font-mono">
                        <Check size={10} />
                        <span>VALID</span>
                      </div>
                    )}
                    <div className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] rounded-md font-mono">
                      JSON
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Panduan ──────────────────────────────────────── */}
          <div className="bg-white/50 backdrop-blur-sm border border-slate-200/60 rounded-xl p-5">
            <h2 className="flex items-center space-x-2 text-sm font-bold text-slate-800 mb-3">
              <Info size={16} className="text-blue-500" />
              <span>Panduan Penggunaan</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="flex items-center justify-center w-5 h-5 bg-blue-100 text-blue-700 rounded-full font-bold text-[10px]">1</span>
                  <strong>Pilih Mode</strong>
                </div>
                <p className="pl-7 text-slate-500">
                  Klik dropdown di atas untuk memilih mode konversi, atau gunakan Auto Detect.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="flex items-center justify-center w-5 h-5 bg-blue-100 text-blue-700 rounded-full font-bold text-[10px]">2</span>
                  <strong>Masukkan Data</strong>
                </div>
                <p className="pl-7 text-slate-500">
                  Ketik atau tempel data di kolom kiri. Hasil JSON muncul secara real-time.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="flex items-center justify-center w-5 h-5 bg-blue-100 text-blue-700 rounded-full font-bold text-[10px]">3</span>
                  <strong>Salin atau Unduh</strong>
                </div>
                <p className="pl-7 text-slate-500">
                  Klik Salin untuk copy ke clipboard, atau Unduh untuk mendapatkan file .json.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t border-slate-200/60 bg-white/40 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 space-y-2 md:space-y-0">
          <p className="flex items-center space-x-1">
            <span>Dibuat dengan</span>
            <Heart size={12} className="text-red-400 fill-red-400" />
            <span>menggunakan React, Vite &amp; Tailwind CSS</span>
          </p>
          <p>
            © {new Date().getFullYear()} Generator Teks ke JSON · Open Source &amp; Gratis
          </p>
        </div>
      </footer>
    </div>
  );
}
