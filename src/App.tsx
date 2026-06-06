import { useState, useEffect } from 'react';
import {
  Download,
  Copy,
  FileJson,
  ArrowRightLeft,
  Check,
  AlignLeft,
  List,
  Table,
  FileText,
} from 'lucide-react';

type Mode = 'kv' | 'lines' | 'csv';

const placeholders: Record<Mode, string> = {
  kv: 'nama: Budi\numur: 25\nkota: Medan\npekerjaan: Developer',
  lines:
    'a-beta\nabad\nabadi\nabahan\nabakus\nabal\nabalalu\nabam\nabar\nabdi',
  csv: 'nama,umur,kota\nBudi,25,Medan\nSiti,23,Jakarta\nAndi,28,Bandung',
};

export default function App() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [mode, setMode] = useState<Mode>('kv');
  const [copied, setCopied] = useState(false);

  // Logika Konversi
  useEffect(() => {
    if (!inputText.trim()) {
      setOutputText('');
      return;
    }

    try {
      let result: unknown;
      const text = inputText.trim();

      if (mode === 'lines') {
        result = text
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
      } else if (mode === 'kv') {
        const obj: Record<string, string | number> = {};
        text.split('\n').forEach((line) => {
          const match = line.match(/^([^:=]+)[:=](.*)$/);
          if (match) {
            const key = match[1].trim();
            let value: string | number = match[2].trim();
            if (!isNaN(Number(value)) && value !== '') {
              value = Number(value);
            }
            obj[key] = value;
          }
        });
        result = obj;
      } else if (mode === 'csv') {
        const lines = text
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length < 2) {
          result = [];
        } else {
          const headers = lines[0].split(',').map((h) => h.trim());
          result = lines.slice(1).map((line) => {
            const values = line.split(',').map((v) => v.trim());
            const obj: Record<string, string | number> = {};
            headers.forEach((h, i) => {
              let val: string | number = values[i] || '';
              if (!isNaN(Number(val)) && val !== '') val = Number(val);
              obj[h] = val;
            });
            return obj;
          });
        }
      }

      setOutputText(JSON.stringify(result, null, 4));
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      setOutputText(`// Terjadi kesalahan saat memproses teks:\n${msg}`);
    }
  }, [inputText, mode]);

  // Fungsi Copy
  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Fungsi Download JSON
  const handleDownload = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hasil-generate.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Set default text saat tombol mode diklik dan input kosong
  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    if (!inputText) {
      setInputText(placeholders[newMode]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex items-center space-x-4 pb-5 border-b border-slate-200/80">
          <div className="p-3.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl text-white shadow-lg shadow-blue-200/60">
            <FileJson size={30} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              Generator Teks ke JSON
            </h1>
            <p className="text-slate-500 text-sm md:text-base">
              Ubah teks mentah menjadi format JSON yang terstruktur dengan
              mudah.
            </p>
          </div>
        </header>

        {/* Kontrol Mode */}
        <div className="flex flex-wrap gap-3">
          {([
            { id: 'kv' as Mode, label: 'Kunci : Nilai', icon: List },
            { id: 'lines' as Mode, label: 'Baris ke Array', icon: AlignLeft },
            { id: 'csv' as Mode, label: 'CSV ke JSON', icon: Table },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleModeChange(id)}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer ${
                mode === id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200/50 scale-[1.02]'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Main Editor Area */}
        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Kolom Input */}
          <div className="flex flex-col space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                <FileText size={16} className="text-blue-500" />
                <span>Teks Masukan</span>
              </label>
              <button
                onClick={() => setInputText('')}
                className="text-xs text-slate-400 hover:text-red-500 transition-colors font-medium cursor-pointer"
              >
                Bersihkan
              </button>
            </div>
            <textarea
              className="w-full h-96 p-4 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 outline-none resize-none font-mono text-sm leading-relaxed transition-shadow placeholder:text-slate-300"
              placeholder={placeholders[mode]}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {mode === 'kv' &&
                'Format: kunci: nilai (contoh: nama: Budi). Satu pasangan per baris.'}
              {mode === 'lines' &&
                'Format: Teks biasa. Setiap baris baru akan menjadi elemen dalam Array.'}
              {mode === 'csv' &&
                'Format: nilai,nilai,nilai. Baris pertama akan dijadikan sebagai kunci (header).'}
            </p>
          </div>

          {/* Icon Panah (hanya desktop) */}
          <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center w-11 h-11 bg-white border border-slate-200 rounded-full shadow-lg z-10 text-blue-500">
            <ArrowRightLeft size={20} />
          </div>

          {/* Kolom Output */}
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
                  className={`flex items-center space-x-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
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
                  className="flex items-center space-x-1.5 text-xs px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Download size={14} />
                  <span>Unduh File</span>
                </button>
              </div>
            </div>

            <div className="relative h-96">
              <textarea
                readOnly
                className="w-full h-full p-4 bg-slate-900 text-emerald-400 border border-slate-700/50 rounded-xl shadow-inner focus:outline-none resize-none font-mono text-sm leading-relaxed selection:bg-emerald-900/40"
                value={
                  outputText ||
                  '{\n    // Hasil JSON akan muncul di sini...\n}'
                }
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="pt-4 border-t border-slate-200/60 text-center">
          <p className="text-xs text-slate-400">
            Generator Teks ke JSON &mdash; Konversi teks mentah menjadi JSON
            secara instan.
          </p>
        </footer>
      </div>
    </div>
  );
}
