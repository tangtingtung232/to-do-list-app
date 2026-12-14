// store.js — State management (in-memory) + localStorage sync

/** Key localStorage untuk menyimpan Task_List yang diserialisasi sebagai JSON. */
const STORAGE_KEY = 'todolist-app-tasks';

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {boolean} completed
 * @property {number} createdAt
 */

/**
 * @typedef {Object} AppState
 * @property {Task[]} tasks            Urutan internal: terbaru di index 0
 * @property {'all'|'active'|'completed'} filter
 * @property {boolean} storageAvailable
 */

/**
 * Single source of truth — state aplikasi di memori.
 * @type {AppState}
 */
const state = {
  tasks: [],
  filter: 'all',
  storageAvailable: true,
};

/**
 * Mendeteksi ketersediaan localStorage dengan melakukan test write/read/remove.
 * Mengembalikan `false` jika localStorage tidak ada atau operasinya melempar
 * exception (mis. mode privat, kuota penuh, atau diblokir kebijakan browser).
 * @returns {boolean}
 */
function detectStorageAvailable() {
  try {
    if (typeof localStorage === 'undefined' || localStorage === null) {
      return false;
    }
    const testKey = '__todolist-app-storage-test__';
    localStorage.setItem(testKey, testKey);
    localStorage.getItem(testKey);
    localStorage.removeItem(testKey);
    return true;
  } catch (_err) {
    return false;
  }
}

// Deteksi ketersediaan localStorage saat inisialisasi modul.
state.storageAvailable = detectStorageAvailable();

/**
 * Mengembalikan status ketersediaan localStorage.
 * @returns {boolean}
 */
export function isStorageAvailable() {
  return state.storageAvailable;
}

/**
 * Menyimpan array `tasks` ke localStorage sebagai JSON dengan key
 * `"todolist-app-tasks"`. Jika localStorage tidak tersedia atau operasi tulis
 * melempar exception, kembalikan `{ ok: false }`; state in-memory tetap utuh.
 * @returns {{ ok: boolean }}
 */
export function saveToStorage() {
  if (!state.storageAvailable) {
    return { ok: false };
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    return { ok: true };
  } catch (_err) {
    return { ok: false };
  }
}

/**
 * Memuat Task_List dari localStorage ke state.
 * Jika key tidak ada atau nilainya kosong, state `tasks` tetap kosong dan
 * mengembalikan `{ ok: true }`. Jika localStorage tidak tersedia, atau operasi
 * baca/parse melempar exception, kembalikan `{ ok: false }`.
 * @returns {{ ok: boolean }}
 */
export function loadFromStorage() {
  if (!state.storageAvailable) {
    return { ok: false };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null || raw === '') {
      state.tasks = [];
      return { ok: true };
    }
    const parsed = JSON.parse(raw);
    state.tasks = Array.isArray(parsed) ? parsed : [];
    return { ok: true };
  } catch (_err) {
    return { ok: false };
  }
}

/**
 * Mengembalikan salinan array Task saat ini.
 * @returns {Task[]}
 */
export function getTasks() {
  return state.tasks.slice();
}

/**
 * Menambahkan Task baru ke state (disisipkan di index 0 — terbaru di atas)
 * dan menyimpan ke localStorage.
 * @param {Task} task
 */
export function addTask(task) {
  state.tasks.unshift(task);
  saveToStorage();
}

/**
 * Menghapus Task berdasarkan id.
 * @param {string} id
 */
export function deleteTask(id) {
  state.tasks = state.tasks.filter((task) => task.id !== id);
  saveToStorage();
}

/**
 * Memperbarui Task berdasarkan id dengan properti parsial.
 * Hanya properti yang diberikan pada `changes` yang diubah.
 * @param {string} id
 * @param {Partial<Task>} changes
 */
export function updateTask(id, changes) {
  state.tasks = state.tasks.map((task) =>
    task.id === id ? { ...task, ...changes } : task
  );
  saveToStorage();
}

/**
 * Mengembalikan Filter yang sedang aktif.
 * @returns {'all' | 'active' | 'completed'}
 */
export function getFilter() {
  return state.filter;
}

/**
 * Mengubah Filter aktif.
 * @param {'all' | 'active' | 'completed'} filter
 */
export function setFilter(filter) {
  state.filter = filter;
}
