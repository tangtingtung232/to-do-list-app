# Panduan Kontribusi

Terima kasih atas minat Anda untuk berkontribusi pada proyek Daftar Tugas (Todolist App). Dokumen ini menjelaskan alur kerja, standar gaya penulisan kode, dan etika komunikasi yang berlaku dalam proyek. Mohon membaca panduan ini sebelum membuka issue atau mengirimkan Pull Request.

## Daftar Isi

- [Memulai](#memulai)
- [Alur Kerja Kontribusi](#alur-kerja-kontribusi)
- [Aturan Pull Request](#aturan-pull-request)
- [Standar Gaya Penulisan Kode](#standar-gaya-penulisan-kode)
- [Standar Pengujian](#standar-pengujian)
- [Konvensi Commit](#konvensi-commit)
- [Etika Komunikasi](#etika-komunikasi)

## Memulai

Proyek ini tidak memerlukan proses build. Dependensi hanya dibutuhkan untuk menjalankan pengujian.

```bash
# Pasang dependensi pengembangan
npm install

# Jalankan aplikasi melalui server lokal
npm start

# Jalankan pengujian
npm run test
```

Sebelum mulai mengerjakan perubahan, pastikan Anda memahami arsitektur proyek. Konteks desain lengkap tersedia pada:

- `README.md` — gambaran umum, fitur, dan arsitektur.
- `.kiro/specs/todolist-app/requirements.md` — kriteria penerimaan per fitur.
- `.kiro/specs/todolist-app/design.md` — keputusan desain, interface, dan model data.
- `.kiro/specs/todolist-app/tasks.md` — daftar tugas implementasi beserta keterlacakan requirement.

## Alur Kerja Kontribusi

1. Fork repositori dan klon salinan Anda secara lokal.
2. Buat branch baru dari branch utama untuk setiap unit perubahan. Jangan bekerja langsung pada branch utama.
3. Lakukan perubahan dengan mengikuti standar gaya penulisan kode di bawah.
4. Tambahkan atau perbarui pengujian yang relevan dengan perubahan Anda.
5. Jalankan seluruh pengujian secara lokal dan pastikan semuanya lulus.
6. Commit perubahan dengan pesan yang jelas, lalu buka Pull Request.

### Penamaan Branch

Gunakan prefiks yang menggambarkan jenis perubahan, diikuti deskripsi singkat dengan tanda hubung:

```
feat/filter-berdasarkan-tanggal
fix/validasi-judul-kosong
docs/perbarui-readme
refactor/pisahkan-renderer
test/tambah-property-filter
```

## Aturan Pull Request

Setiap Pull Request wajib memenuhi ketentuan berikut.

- Satu Pull Request menangani satu tujuan yang terfokus. Hindari menggabungkan banyak perubahan tidak terkait dalam satu PR.
- Judul PR ringkas dan deskriptif, sebaiknya tidak melebihi 70 karakter.
- Deskripsi PR menjelaskan tiga hal: ringkasan perubahan, alasan perubahan, dan cara pengujian yang dilakukan.
- Sertakan rujukan ke issue terkait bila ada, serta ke requirement pada spec apabila perubahan menyangkut fitur yang terdokumentasi.
- Seluruh pengujian (`npm run test:run`) harus lulus sebelum PR diajukan untuk ditinjau.
- Perubahan tidak memperkenalkan dependensi runtime baru. Proyek ini berkomitmen pada JavaScript murni tanpa framework atau bundler.
- Pastikan perubahan dapat berjalan dengan membuka `index.html` secara langsung, tanpa langkah build tambahan.
- Perubahan pada perilaku aplikasi sebaiknya diiringi pembaruan pengujian dan, bila relevan, pembaruan dokumentasi.

### Daftar Periksa Sebelum Mengajukan

- [ ] Kode mengikuti standar gaya penulisan proyek.
- [ ] Pengujian baru ditambahkan untuk fitur atau perbaikan bug.
- [ ] Seluruh pengujian lulus secara lokal.
- [ ] Tidak ada dependensi runtime baru yang ditambahkan.
- [ ] Dokumentasi diperbarui bila diperlukan.
- [ ] Judul dan deskripsi PR telah mengikuti ketentuan di atas.

## Standar Gaya Penulisan Kode

Konsistensi gaya menjaga basis kode mudah dibaca dan dirawat. Ketentuan berikut mencerminkan konvensi yang telah berlaku di dalam proyek.

### Prinsip Umum

- Gunakan JavaScript ES6+ dengan ES Modules native (`import` dan `export`). Tidak ada transpilasi maupun bundler.
- Tidak menambahkan dependensi runtime eksternal. Seluruh logika aplikasi ditulis dengan vanilla JavaScript.
- Hormati arsitektur MVC ringan dan aliran data satu arah:
  `Interaksi pengguna -> app.js -> store.js -> renderer.js -> DOM`.
- Lapisan View (`renderer.js` dan `components/`) membaca state dari Store dan tidak pernah memutasi state secara langsung.
- Seluruh state aplikasi menjadi satu sumber kebenaran di dalam `store.js`. `localStorage` hanya berperan sebagai lapisan persistensi.
- Setelah setiap mutasi state, panggil fungsi render (`renderAll` atau fungsi render tertarget). Hindari patch DOM parsial secara manual.

### Format dan Penamaan

- Gunakan indentasi dua spasi.
- Akhiri pernyataan dengan titik koma.
- Gunakan tanda kutip tunggal untuk string pada berkas JavaScript.
- Gunakan `const` secara default, dan `let` hanya bila nilai memang perlu berubah. Hindari `var`.
- Penamaan fungsi dan variabel menggunakan gaya camelCase (contoh: `validateTitle`, `renderTaskList`).
- Nama berkas komponen menggunakan camelCase sesuai konvensi direktori `src/components/` (contoh: `taskForm.js`, `filterBar.js`).
- Fungsi yang murni (tanpa efek samping ke DOM atau state) sebaiknya dipertahankan tetap murni agar mudah diuji, sebagaimana `computeSummary` dan `validateTitle`.

### Dokumentasi Kode

- Gunakan komentar JSDoc untuk fungsi yang diekspor, mencakup deskripsi singkat, parameter, dan nilai kembalian.
- Tambahkan komentar penjelas pada bagian logika yang tidak langsung terlihat alasannya, bukan pada kode yang sudah jelas dengan sendirinya.

### Bahasa

- Teks antarmuka pengguna, dokumentasi, dan pesan yang ditampilkan kepada pengguna ditulis dalam Bahasa Indonesia.
- Nama kode (fungsi, variabel) dan komentar teknis boleh ditulis dalam Bahasa Inggris.

## Standar Pengujian

Proyek menggunakan [Vitest](https://vitest.dev/) dengan environment `jsdom`, dan [fast-check](https://fast-check.dev/) untuk property-based testing. Terdapat dua lapisan pengujian yang saling melengkapi.

- Unit test menguji skenario konkret, kondisi batas, dan kasus error.
- Property-based test menguji properti universal atas input yang dibangkitkan secara acak, dengan minimal 100 iterasi per properti.

### Konvensi Penulisan Pengujian

- Berkas pengujian diletakkan berdampingan dengan kode sumber terkait dan ditemukan otomatis oleh Vitest.
- Gunakan akhiran berkas yang konsisten: `*.unit.test.js` untuk unit test dan `*.property.test.js` untuk property-based test.
- Setiap property test wajib menyertakan komentar penanda dengan format berikut:

  ```js
  // Feature: todolist-app, Property N: <nama properti>
  ```

- Jalankan `npm run test:run` sebelum mengajukan Pull Request dan pastikan seluruh pengujian lulus.

## Konvensi Commit

- Tulis pesan commit yang ringkas dan deskriptif, menjelaskan maksud perubahan.
- Gunakan kalimat imperatif pada baris ringkasan, misalnya "tambah validasi judul" alih-alih "menambahkan validasi judul".
- Jaga baris ringkasan tetap singkat, dan gunakan badan pesan untuk konteks tambahan bila diperlukan.
- Pisahkan perubahan yang tidak berkaitan ke dalam commit yang berbeda agar riwayat mudah ditinjau.

## Etika Komunikasi

Kami berkomitmen menjaga lingkungan kolaborasi yang terbuka, ramah, dan saling menghormati. Seluruh kontributor diharapkan mematuhi etika berikut.

- Bersikap hormat dan profesional dalam setiap interaksi, baik pada issue, Pull Request, maupun diskusi.
- Sampaikan kritik secara membangun. Fokuskan umpan balik pada kode dan gagasan, bukan pada pribadi.
- Terima umpan balik dengan lapang dada dan asumsikan niat baik dari pihak lain.
- Berikan konteks yang memadai ketika melaporkan masalah: langkah untuk mereproduksi, perilaku yang diharapkan, dan perilaku yang terjadi.
- Bersabar terhadap kontributor baru dan bantu mereka memahami konvensi proyek.
- Hindari bahasa yang merendahkan, diskriminatif, atau melecehkan dalam bentuk apa pun.
- Jaga diskusi tetap relevan dengan topik dan tujuan proyek.

Dengan berkontribusi pada proyek ini, Anda menyetujui untuk menjunjung standar perilaku di atas demi menjaga komunitas yang sehat dan produktif.
