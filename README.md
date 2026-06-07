# 📋 Generator Teks ke JSON

> Ubah teks mentah menjadi format JSON yang terstruktur dengan mudah — langsung di browser, tanpa perlu instalasi!

[![Built with Vite](https://img.shields.io/badge/Built%20with-Vite-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Deploy to GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-222?logo=github&logoColor=white)](#-deploy-ke-github-pages)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## ✨ Fitur

| Fitur | Deskripsi |
|---|---|
| 🪄 **Auto Detect → JSON** | Menganalisis data dan otomatis memilih format JSON terbaik berdasarkan prioritas deteksi |
| 🔒 **Strict JSON** | Semua nilai dijadikan string (double quote). Output 100% valid `JSON.parse()` |
| 🔑 **Key : Value** | Konversi pasangan `kunci: nilai` atau `kunci=nilai` menjadi objek JSON. Angka otomatis dikonversi |
| 📝 **Baris → Array** | Setiap baris teks menjadi elemen array. Baris kosong diabaikan. Urutan dipertahankan |
| 📊 **CSV → JSON** | CSV dengan header menjadi array of objects. Angka dan boolean otomatis dideteksi |
| ↹ **TSV → JSON** | TSV dengan header di baris pertama dan kolom dipisahkan menggunakan TAB |
| 🔁 **Antonim → Object** | Kata pertama menjadi key, kata kedua menjadi value, dan hasil otomatis diubah ke huruf kecil |
| 🔄 **Sinonim → Object** | Kata pertama menjadi key dan kata kedua menjadi value dalam JSON object valid |
| 🗣️ **Bahasa Gaul → JSON** | Kata slang menjadi key dan arti menjadi value dalam kamus JSON valid |
| 🌐 **Language Pack → JSON** | Teks sumber menjadi key dan terjemahan menjadi value dalam file language pack JSON |
| 🔃 **Reverse JSON** | Membalik key dan value dari JSON object menjadi object baru yang valid |
| 🧭 **Path → Nested JSON** | Konversi path notation dengan titik (`.`) menjadi nested JSON bertingkat |
| 📐 **JSON → Schema Draft-07** | Membuat JSON Schema Draft-07 valid dari data JSON dengan deteksi tipe otomatis |
| ✅ **Validasi Real-time** | Indikator validitas JSON langsung terlihat di status bar dan output |
| 📋 **Salin ke Clipboard** | Satu klik untuk menyalin hasil JSON |
| 💾 **Unduh File .json** | Download hasil konversi sebagai file `.json` |
| ⚡ **Konversi Real-time** | Hasil langsung muncul saat mengetik |
| 📱 **Responsif** | Tampilan optimal di desktop, tablet, dan mobile |
| 🌐 **Tanpa Server** | Semua proses di browser, data tidak dikirim ke server manapun |

---

## 📖 Mode Konversi

### 1. Auto Detect → JSON

Mode ini akan menganalisis data dan memilih format JSON yang paling sesuai dengan prioritas berikut:

1. JSON → validasi dan perbaiki
2. CSV → JSON Array
3. TSV → JSON Array
4. Key=Value → JSON Object
5. Daftar kata → JSON Array
6. Kamus → JSON Object
7. Antonim/Sinonim → JSON Object

```
Input:                          Output:
user.name=Budi                  {
user.age=20                       "user": {
user.address.city=Bandung           "name": "Budi",
                                     "age": 20,
                                     "address": {
                                       "city": "Bandung"
                                     }
                                   }
                                 }
```

### 2. Strict JSON — Semua Nilai String

Semua nilai dijadikan string. Cocok ketika butuh kontrol penuh terhadap tipe data.

```
Input:                          Output:
nama = Budi                     {
umur = 20                         "nama": "Budi",
kota = Jakarta                    "umur": "20",
                                  "kota": "Jakarta"
                                }
```

### 3. Key : Value — Deteksi Angka Otomatis

Angka otomatis dikonversi ke tipe `number`.

```
Input:                          Output:
nama: Budi                      {
umur: 25                          "nama": "Budi",
kota: Medan                       "umur": 25,
                                  "kota": "Medan"
                                }
```

### 4. Baris → Array

Setiap baris menjadi elemen array. Baris kosong diabaikan. Urutan data dipertahankan.

```
Input:                          Output:
apel                            [
jeruk                             "apel",
mangga                            "jeruk",
                                  "mangga"
                                ]
```

### 5. CSV → JSON — Deteksi Angka & Boolean

Baris pertama = header. Angka dan boolean (`true`/`false`) otomatis dideteksi.

```
Input:                          Output:
nama,umur,aktif                 [
Budi,25,true                      {
Ani,18,false                        "nama": "Budi",
                                    "umur": 25,
                                    "aktif": true
                                  },
                                  {
                                    "nama": "Ani",
                                    "umur": 18,
                                    "aktif": false
                                  }
                                ]
```

### 6. TSV → JSON

Baris pertama = header. Kolom dipisahkan menggunakan karakter TAB.

```
Input:                          Output:
nama<TAB>umur<TAB>kota          [
Budi<TAB>25<TAB>Medan             {
Siti<TAB>23<TAB>Jakarta             "nama": "Budi",
                                      "umur": "25",
                                      "kota": "Medan"
                                    },
                                    {
                                      "nama": "Siti",
                                      "umur": "23",
                                      "kota": "Jakarta"
                                    }
                                  ]
```

### 7. Antonim → Object

Setiap baris berformat `kata1,kata2`. Kata pertama menjadi key, kata kedua menjadi value, dan semuanya diubah ke huruf kecil.

```
Input:                          Output:
cepat,lambat                    {
panas,dingin                      "cepat": "lambat",
                                  "panas": "dingin"
                                }
```

### 8. Sinonim → Object

Setiap baris berformat `kata1,kata2`. Kata pertama menjadi key dan kata kedua menjadi value.

```
Input:                          Output:
indah,elok                      {
cerdas,pintar                     "indah": "elok",
                                  "cerdas": "pintar"
                                }
```

### 9. Bahasa Gaul → JSON

Setiap baris berformat `slang = arti`. Kata slang menjadi key dan arti menjadi value.

```
Input:                          Output:
gws = semoga lekas sembuh       {
pdkt = pendekatan                 "gws": "semoga lekas sembuh",
                                  "pdkt": "pendekatan"
                                }
```

### 10. Language Pack → JSON

Setiap baris berformat `teks sumber = terjemahan`. Teks sumber menjadi key dan terjemahan menjadi value.

```
Input:                          Output:
hello = halo                    {
goodbye = selamat tinggal         "hello": "halo",
                                  "goodbye": "selamat tinggal"
                                }
```

### 11. Reverse JSON

Tempel JSON object yang valid. Value lama akan menjadi key baru dan key lama akan menjadi value baru.

```
Input:                          Output:
{                               {
  "hello": "halo",              "halo": "hello",
  "goodbye": "selamat tinggal"   "selamat tinggal": "goodbye"
}                               }
```

### 12. Path → Nested JSON

Gunakan titik (`.`) sebagai pemisah level untuk membentuk nested JSON.

```
Input:                          Output:
user.name=Budi                  {
user.age=20                       "user": {
user.address.city=Bandung           "name": "Budi",
                                     "age": 20,
                                     "address": {
                                       "city": "Bandung"
                                     }
                                   }
                                 }
```

### 13. JSON → Schema Draft-07

Tempel data JSON yang valid, lalu aplikasi akan membuat JSON Schema Draft-07 secara otomatis.

```
Input:                          Output:
{                               {
  "hello": "halo",              "$schema": "http://json-schema.org/draft-07/schema#",
  "count": 2,                    "type": "object",
  "active": true                 "properties": {
}                                   "hello": { "type": "string" },
                                    "count": { "type": "integer" },
                                    "active": { "type": "boolean" }
                                  },
                                  "required": ["hello", "count", "active"],
                                  "additionalProperties": false
                                }
```

---

## 🚀 Mulai Cepat

### Prasyarat

- [Node.js](https://nodejs.org/) versi 18+
- npm / yarn / pnpm

### Instalasi

```bash
git clone https://github.com/username/text-to-json-generator.git
cd text-to-json-generator
npm install
npm run dev
```

Buka [http://localhost:5173](http://localhost:5173)

### Build Produksi

```bash
npm run build
```

### Preview

```bash
npm run preview
```

---

## 🛠️ Tech Stack

| Teknologi | Kegunaan |
|---|---|
| [React 19](https://react.dev/) | Library UI |
| [Vite 7](https://vitejs.dev/) | Build tool & dev server |
| [TypeScript 5](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS 4](https://tailwindcss.com/) | Styling |
| [Lucide React](https://lucide.dev/) | Ikon |

---

## 📁 Struktur Proyek

```
text-to-json-generator/
├── src/
│   ├── App.tsx              # Komponen utama
│   ├── main.tsx             # Entry point
│   └── index.css            # Tailwind imports
├── .github/workflows/
│   └── deploy.yml           # GitHub Actions deploy
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
├── LICENSE
├── CONTRIBUTING.md
├── .gitignore
└── README.md
```

---

## 🌍 Deploy ke GitHub Pages

### Otomatis (GitHub Actions)

1. Push repositori ke GitHub
2. Buka **Settings → Pages → Source: GitHub Actions**
3. Push ke branch `main` — deploy otomatis

Akses: `https://<username>.github.io/<repo-name>/`

### Manual

```bash
npm run build
npx gh-pages -d dist
```

---

## 🤝 Kontribusi

Lihat [CONTRIBUTING.md](CONTRIBUTING.md) untuk panduan lengkap.

---

## 📜 Lisensi

[MIT License](LICENSE)

---

<p align="center">
  Dibuat dengan ❤️ di Indonesia
</p>
