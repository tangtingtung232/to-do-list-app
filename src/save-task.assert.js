// save-task.assert.js — Uji sederhana alur "save task" dengan console.assert
//
// Pengujian MANUAL tanpa pustaka: hanya memakai console.assert & console.log.
// Cara pakai:
//   Node  : node src/save-task.assert.js
//   Browser (DevTools): muat sebagai <script type="module">
//
// Alur "save task": validateTitle -> createTask -> addTask -> saveToStorage.

import { validateTitle, createTask } from './taskModel.js';
import {
  addTask,
  getTasks,
  deleteTask,
  saveToStorage,
  loadFromStorage,
  isStorageAvailable,
} from './store.js';

// --- Polyfill localStorage sederhana bila dijalankan di Node (tanpa DOM) ------
if (typeof globalThis.localStorage === 'undefined') {
  const _store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (_store.has(k) ? _store.get(k) : null),
    setItem: (k, v) => _store.set(k, String(v)),
    removeItem: (k) => _store.delete(k),
    clear: () => _store.clear(),
  };
}

console.log('=== Uji save task (console.assert) ===');

// =============================================================================
// 1. INPUT NORMAL
// =============================================================================
const vNormal = validateTitle('Beli susu');
console.assert(vNormal.valid === true, 'NORMAL: "Beli susu" seharusnya valid');

const task = createTask('Beli susu');
console.assert(task.title === 'Beli susu', 'NORMAL: title harus ter-trim & sama');
console.assert(task.completed === false, 'NORMAL: task baru harus completed=false');
console.assert(typeof task.id === 'string' && task.id.length > 0, 'NORMAL: id harus string non-kosong');
console.assert(typeof task.createdAt === 'number', 'NORMAL: createdAt harus number');

addTask(task);
const afterAdd = getTasks();
console.assert(afterAdd.length === 1, 'NORMAL: harus ada 1 task setelah addTask');
console.assert(afterAdd[0].id === task.id, 'NORMAL: task yang disimpan harus task yang sama');

if (isStorageAvailable()) {
  const saveResult = saveToStorage();
  console.assert(saveResult.ok === true, 'NORMAL: saveToStorage harus { ok: true }');

  const loadResult = loadFromStorage();
  console.assert(loadResult.ok === true, 'NORMAL: loadFromStorage harus { ok: true }');
  console.assert(getTasks()[0].title === 'Beli susu', 'NORMAL: data hasil load harus identik');
}

// =============================================================================
// 2. INPUT NEGATIF
// =============================================================================
const vEmpty = validateTitle('');
console.assert(vEmpty.valid === false, 'NEGATIF: judul kosong harus ditolak');

const vSpaces = validateTitle('    ');
console.assert(vSpaces.valid === false, 'NEGATIF: judul spasi harus ditolak');

const vShort = validateTitle('ab');
console.assert(vShort.valid === false, 'NEGATIF: judul 2 karakter harus ditolak');

const vLong = validateTitle('a'.repeat(51));
console.assert(vLong.valid === false, 'NEGATIF: judul 51 karakter harus ditolak');

const vNull = validateTitle(null);
console.assert(vNull.valid === false, 'NEGATIF: input null harus ditolak');

const jumlahSebelum = getTasks().length;
const judulNegatif = 'ab';
if (validateTitle(judulNegatif).valid) {
  addTask(createTask(judulNegatif));
}
console.assert(
  getTasks().length === jumlahSebelum,
  'NEGATIF: task dengan judul tidak valid tidak boleh tersimpan'
);

// =============================================================================
// 3. KEGAGALAN SIMPAN (localStorage melempar error → saveToStorage { ok: false })
// =============================================================================
// Hanya relevan bila storage terdeteksi tersedia saat modul dimuat.
if (isStorageAvailable()) {
  const setItemAsli = globalThis.localStorage.setItem;

  // Paksa setItem melempar exception untuk meniru kuota penuh / akses diblokir.
  globalThis.localStorage.setItem = () => {
    throw new Error('Simulasi: localStorage.setItem gagal');
  };

  const hasilGagal = saveToStorage();
  console.assert(
    hasilGagal.ok === false,
    'KEGAGALAN: saveToStorage harus { ok: false } saat setItem melempar error'
  );

  // Pulihkan setItem agar tidak mengganggu uji/bersih-bersih berikutnya.
  globalThis.localStorage.setItem = setItemAsli;

  // Setelah dipulihkan, penyimpanan harus berhasil lagi.
  const hasilPulih = saveToStorage();
  console.assert(
    hasilPulih.ok === true,
    'KEGAGALAN: saveToStorage harus { ok: true } lagi setelah setItem dipulihkan'
  );
}

// --- Bersih-bersih agar state tidak bocor antar-run ---------------------------
getTasks().forEach((t) => deleteTask(t.id));

console.log('=== Selesai. Jika tidak ada pesan "Assertion failed" di atas, semua assert lolos. ===');
