# Generator Teks ke JSON

Aplikasi web React + Vite + Tailwind CSS untuk mengubah teks mentah menjadi JSON secara cepat.

## Fitur

- Konversi `kunci: nilai` menjadi object JSON.
- Konversi daftar baris menjadi array JSON.
- Konversi CSV sederhana menjadi array of objects JSON.
- Salin hasil JSON ke clipboard.
- Unduh hasil sebagai file `.json`.
- Siap deploy ke GitHub Pages.

## Demo Lokal

## Prasyarat

- Node.js 20+ (disarankan versi LTS terbaru)
- npm

## Menjalankan di lokal

1. Clone repository.
2. Install dependencies:

```bash
npm install
```

3. Jalankan mode development:

```bash
npm run dev
```

4. Buka URL yang tampil di terminal (biasanya `http://localhost:5173`).

## Build Production

```bash
npm run build
```

Hasil build ada di folder `dist/`.

## Deploy ke GitHub Pages

Project ini sudah dilengkapi workflow GitHub Actions di:

- `.github/workflows/deploy-gh-pages.yml`

Langkah aktivasi:

1. Push code ke repository GitHub.
2. Buka **Settings > Pages**.
3. Pada **Build and deployment**, pilih **Source: GitHub Actions**.
4. Pastikan branch default (misalnya `main`) berisi workflow ini.
5. Setiap push ke `main` akan otomatis build dan deploy.

Catatan:

- Karena project menggunakan `vite-plugin-singlefile`, output produksi menjadi satu file HTML ter-inline sehingga aman untuk GitHub Pages tanpa konfigurasi base path tambahan.

## Struktur Utama

- `src/App.tsx`: UI utama dan logika konversi teks ke JSON.
- `src/main.tsx`: entry point React.
- `src/index.css`: import Tailwind.
- `.github/workflows/deploy-gh-pages.yml`: CI/CD deploy ke GitHub Pages.

## Kontribusi

Silakan baca panduan kontribusi di file `CONTRIBUTING.md`.

## Lisensi

Proyek ini menggunakan lisensi MIT. Lihat file `LICENSE`.