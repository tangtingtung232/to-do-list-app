# Daftar Tugas

Aplikasi Daftar Tugas ini saya buat saat belajar menggunakan Kiro di Dicoding, pada program AWS AI Academy. Proyek ini adalah hasil belajar saya memahami cara membuat aplikasi web sederhana dengan bantuan AI coding assistant, mulai dari menyusun kebutuhan, membuat tampilan, sampai menguji fiturnya dengan Vitest.

**Demo langsung:** https://tangtingtung232.github.io/to-do-list-app/


# Daftar Tugas (Todolist App)

Aplikasi daftar tugas sisi klien (client-side) untuk mengelola tugas harian langsung di dalam browser. Seluruh fungsi berjalan tanpa backend: data pengguna disimpan secara lokal melalui `localStorage`, dengan penanganan yang baik ketika penyimpanan tidak tersedia. Aplikasi dibangun dengan HTML, CSS, dan JavaScript murni (vanilla) menggunakan ES Modules, sehingga dapat dijalankan langsung tanpa proses build.

## Fitur Utama

Fitur berikut disusun berdasarkan analisis langsung terhadap kode sumber proyek.

- Menambahkan tugas baru dengan validasi judul. Judul harus terdiri dari 3 hingga 50 karakter setelah dipangkas spasi (`validateTitle` pada `src/taskModel.js`).
- Menampilkan daftar tugas dengan urutan terbaru di atas. Tugas baru selalu disisipkan pada posisi pertama (`addTask` pada `src/store.js`).
- Mengubah status penyelesaian tugas (toggle selesai/belum selesai), termasuk dukungan interaksi keyboard pada checkbox.
- Menyunting judul tugas secara inline. Tekan Enter untuk menyimpan atau Escape untuk membatalkan.
- Menghapus tugas dengan dialog konfirmasi sebelum penghapusan dieksekusi.
- Menyaring tugas berdasarkan status: Semua, Belum Selesai, dan Selesai (`src/components/filterBar.js`).
- Menampilkan ringkasan jumlah tugas, mencakup total tugas dan jumlah tugas yang belum selesai (`src/components/summary.js`).
- Menyimpan data secara persisten melalui `localStorage`. Bila penyimpanan tidak tersedia, aplikasi tetap berjalan dan menampilkan banner peringatan kepada pengguna (`src/store.js`, `src/renderer.js`).
- Menampilkan notifikasi (toast) ketika operasi penyimpanan gagal, serta banner error ketika data gagal dimuat.

## Cara Instalasi dan Menjalankan Proyek

Proyek tidak memerlukan proses build. Dependensi hanya dibutuhkan untuk menjalankan pengujian.

### Prasyarat

- Node.js dan npm (diperlukan hanya untuk menjalankan server lokal dan pengujian).

### Instalasi

```bash
npm install
```

### Menjalankan Aplikasi

Buka berkas `index.html` secara langsung pada browser. Aplikasi akan berjalan sepenuhnya tanpa langkah tambahan.

Apabila browser Anda membatasi pemuatan ES Modules melalui protokol `file://`, jalankan aplikasi melalui server statis sederhana tanpa perlu menambahkan dependensi, misalnya:

```bash
# Menggunakan npx (paket serve diunduh sementara)
npx serve -l 3000 .

# Atau menggunakan Python bila tersedia
python -m http.server 3000
```

### Menjalankan Pengujian

```bash
# Menjalankan pengujian dalam mode watch
npm run test

# Menjalankan seluruh pengujian satu kali (untuk CI atau verifikasi)
npm run test:run
```

## Struktur Folder

```
todolist-app/
├── index.html              Titik masuk tunggal, dimuat langsung di browser
├── style.css               Seluruh gaya aplikasi (vanilla CSS)
├── package.json            Metadata proyek, skrip, dan dependensi dev
├── vitest.config.js        Konfigurasi test runner Vitest
└── src/
    ├── app.js              Controller: inisialisasi dan pengikatan event DOM
    ├── store.js            Manajemen state in-memory dan sinkronisasi localStorage
    ├── taskModel.js        Factory task (createTask) dan validasi judul (validateTitle)
    ├── renderer.js         Orkestrasi render ulang DOM dari state Store
    └── components/
        ├── taskForm.js     Formulir input tugas, tombol tambah, dan pesan error inline
        ├── taskItem.js     Satu item tugas dalam mode normal maupun mode edit
        ├── taskList.js     Render seluruh daftar tugas atau pesan ketika daftar kosong
        ├── filterBar.js    Tab filter (Semua / Belum Selesai / Selesai) beserta indikator aktif
        └── summary.js      Ringkasan jumlah tugas (total dan belum selesai)
```

Berkas pengujian (unit dan property-based) diletakkan berdampingan dengan kode sumber terkait dan ditemukan secara otomatis oleh Vitest.

### Arsitektur

Aplikasi mengikuti pola MVC ringan dengan aliran data satu arah.

| Lapisan | Berkas | Tanggung Jawab |
|---|---|---|
| Model | `taskModel.js`, `store.js` | Bentuk data, validasi, state in-memory, sinkronisasi localStorage |
| View | `renderer.js`, `components/` | Render DOM dari state Store; tidak pernah memutasi state secara langsung |
| Controller | `app.js` | Mengikat event DOM, memvalidasi input, memanggil Store, memicu render ulang |

Aliran data bersifat satu arah (unidirectional):

```
Interaksi pengguna -> app.js -> store.js (mutasi state + localStorage) -> renderer.js -> DOM
```

Bentuk state aplikasi (`AppState`):

```js
{ tasks: Task[], filter: 'all' | 'active' | 'completed', storageAvailable: boolean }
```

Bentuk objek tugas (`Task`):

```js
{ id: string, title: string, completed: boolean, createdAt: number }
```

Data disimpan pada `localStorage` dengan kunci `todolist-app-tasks`, dalam bentuk array JSON berisi objek `Task`.

## Teknologi yang Digunakan

### Teknologi Inti

- HTML5 dengan markup semantik, menggunakan `index.html` sebagai titik masuk tunggal.
- CSS3 murni (vanilla), tanpa preprocessor maupun framework.
- JavaScript ES6+ dengan ES Modules native, berjalan langsung di browser tanpa transpilasi atau bundler.
- Tanpa dependensi runtime eksternal (tanpa React, Vue, atau Angular).

### Dependensi Pengembangan

- [Vitest](https://vitest.dev/) sebagai test runner dengan environment `jsdom`.
- [fast-check](https://fast-check.dev/) untuk property-based testing.
- [jsdom](https://github.com/jsdom/jsdom) untuk simulasi DOM selama pengujian.

### Penyimpanan

- `localStorage` sebagai lapisan persistensi, dengan kunci `todolist-app-tasks` yang menyimpan array `Task` dalam format JSON.
