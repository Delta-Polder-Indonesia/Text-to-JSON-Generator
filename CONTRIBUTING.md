# Contributing Guide

Terima kasih sudah ingin berkontribusi.

## Alur Kontribusi

1. Fork repository ini.
2. Buat branch fitur/perbaikan baru:

```bash
git checkout -b feat/nama-fitur
```

3. Lakukan perubahan seperlunya.
4. Jalankan pengecekan lokal:

```bash
npm install
npm run build
```

5. Commit perubahan dengan pesan yang jelas.
6. Push branch ke fork Anda.
7. Buat Pull Request ke branch `main` repository utama.

## Standar Kode

- Gunakan TypeScript/React dengan pola yang konsisten.
- Gunakan Tailwind utility class seperlunya, hindari class berulang yang tidak perlu.
- Pertahankan UI tetap sederhana dan mudah digunakan.
- Jangan memasukkan secret/API key ke repository.

## Pelaporan Bug

Saat melaporkan bug, sertakan:

- Langkah reproduksi.
- Hasil yang diharapkan.
- Hasil aktual.
- Screenshot (jika relevan).
- Browser dan OS.

## Saran Fitur

Saat mengusulkan fitur baru, sertakan:

- Masalah yang ingin diselesaikan.
- Alur penggunaan.
- Dampak terhadap pengguna.

Terima kasih atas kontribusinya.