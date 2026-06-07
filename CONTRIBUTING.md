# 🤝 Panduan Kontribusi

Terima kasih telah tertarik untuk berkontribusi pada **Generator Teks ke JSON**! Semua bentuk kontribusi sangat dihargai.

## 📋 Cara Berkontribusi

### Melaporkan Bug

1. Buka tab [Issues](../../issues) di repositori
2. Klik **New Issue**
3. Pilih template **Bug Report**
4. Isi detail bug dengan lengkap:
   - Langkah untuk mereproduksi
   - Perilaku yang diharapkan
   - Perilaku yang terjadi
   - Screenshot (jika ada)
   - Browser dan OS yang digunakan

### Mengusulkan Fitur Baru

1. Buka tab [Issues](../../issues)
2. Klik **New Issue**
3. Pilih template **Feature Request**
4. Jelaskan fitur yang diinginkan dan mengapa fitur tersebut berguna

### Mengirim Pull Request

1. **Fork** repositori ini
2. **Clone** fork Anda:
   ```bash
   git clone https://github.com/username-anda/text-to-json-generator.git
   cd text-to-json-generator
   ```
3. **Buat branch** baru:
   ```bash
   git checkout -b fitur/nama-fitur
   ```
4. **Install dependensi**:
   ```bash
   npm install
   ```
5. **Jalankan development server**:
   ```bash
   npm run dev
   ```
6. Lakukan perubahan dan pastikan:
   - Kode berjalan tanpa error
   - `npm run build` berhasil
   - Tidak ada warning TypeScript
7. **Commit** perubahan:
   ```bash
   git commit -m "feat: menambahkan fitur XYZ"
   ```
8. **Push** ke fork Anda:
   ```bash
   git push origin fitur/nama-fitur
   ```
9. Buat **Pull Request** ke branch `main`

## 📐 Standar Kode

- Gunakan **TypeScript** untuk semua file `.ts` dan `.tsx`
- Gunakan **Tailwind CSS** untuk styling (hindari CSS custom jika memungkinkan)
- Ikuti format [Conventional Commits](https://www.conventionalcommits.org/)
- Pastikan kode responsif untuk mobile dan desktop
- Gunakan komponen fungsional React dengan Hooks

## 🎯 Prioritas Kontribusi

Berikut area yang paling membutuhkan kontribusi:

- [ ] Dukungan format input baru (YAML, TOML, dsb.)
- [ ] Validasi JSON output
- [ ] Tema gelap/terang
- [ ] Internasionalisasi (i18n)
- [ ] Unit testing
- [ ] Aksesibilitas (a11y)

## ❓ Pertanyaan?

Jangan ragu untuk membuka Issue jika ada pertanyaan. Kami siap membantu!
