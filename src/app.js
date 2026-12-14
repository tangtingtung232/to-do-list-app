// app.js — Controller: entry point, initialization, event binding
//
// Lapisan Controller dalam arsitektur MVC ringan. Modul ini mengikat event DOM,
// memvalidasi input, memanggil Store untuk mutasi state + sync localStorage,
// lalu memicu render ulang melalui Renderer. Alur data tetap unidirectional:
//   User interaction → app.js → store.js → renderer.js → DOM
//
// Catatan desain mode edit:
//   Renderer selalu me-render daftar dalam mode normal (membaca dari Store).
//   Agar konvensi "render-on-every-change" tetap terjaga tanpa menambah state
//   edit ke Store, mode edit dikelola secara lokal di sini: sebuah <li> tertentu
//   ditukar (replace) dengan versi edit via renderTaskItem(task, { editing }).
//   Karena semua handler memakai event delegation pada container yang stabil
//   (#task-list, #task-form, #filter-bar), wiring tetap hidup setelah re-render.

import { createTask, validateTitle } from './taskModel.js';
import {
  getTasks,
  setFilter,
  addTask,
  deleteTask,
  updateTask,
  loadFromStorage,
  saveToStorage,
} from './store.js';
import {
  renderAll,
  renderFilter,
  renderTaskList,
  showToast,
  showLoadError,
  updateStorageBanner,
} from './renderer.js';
import {
  getTaskFormValue,
  clearTaskForm,
  showFormError,
  hideFormError,
  focusTaskForm,
} from './components/taskForm.js';
import { renderTaskItem } from './components/taskItem.js';

/** Kontrak ID DOM — lihat index.html. */
const TASK_FORM_ID = 'task-form';
const TASK_LIST_ID = 'task-list';
const FILTER_BAR_ID = 'filter-bar';

/** Pesan toast saat penyimpanan gagal. */
const SAVE_ERROR_MESSAGE = 'Gagal menyimpan perubahan.';

/**
 * Helper aman untuk mengambil elemen berdasarkan id.
 * @param {string} id
 * @returns {HTMLElement | null}
 */
function byId(id) {
  if (typeof document === 'undefined' || !document) return null;
  return document.getElementById(id);
}

/**
 * Mencari task berdasarkan id dari Store.
 * @param {string} id
 * @returns {Task | undefined}
 */
function findTask(id) {
  return getTasks().find((task) => task.id === id);
}

/**
 * Menyimpan state terkini ke localStorage lalu render ulang penuh.
 * State di memori sudah dimutasi oleh pemanggil (via Store) sebelum ini.
 * Jika penyimpanan gagal, tampilkan toast error; render ulang tetap dijalankan.
 */
function persistAndRender() {
  const result = saveToStorage();
  if (!result || result.ok === false) {
    showToast(SAVE_ERROR_MESSAGE);
  }
  renderAll();
}

// ---------------------------------------------------------------------------
// Task_Form — tambah task
// ---------------------------------------------------------------------------

/**
 * Handler submit Task_Form: validasi judul lalu tambah task.
 * @param {Event} event
 */
function handleFormSubmit(event) {
  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }

  const title = getTaskFormValue();
  const result = validateTitle(title);

  if (!result.valid) {
    showFormError(result.error);
    focusTaskForm();
    return;
  }

  hideFormError();
  addTask(createTask(title));
  clearTaskForm();
  persistAndRender();
  focusTaskForm();
}

// ---------------------------------------------------------------------------
// Task_List — toggle / delete / edit / save / cancel (event delegation)
// ---------------------------------------------------------------------------

/**
 * Mencari <li> task terdekat dari sebuah elemen, mengembalikan { li, id }.
 * @param {EventTarget | null} target
 * @returns {{ li: HTMLElement, id: string } | null}
 */
function resolveTaskItem(target) {
  if (!target || typeof target.closest !== 'function') return null;
  const li = target.closest('li[data-id]');
  if (!li) return null;
  return { li, id: li.dataset.id };
}

/**
 * Menukar isi sebuah <li> dengan versi render baru (mode normal/edit).
 * Mempertahankan posisi elemen di dalam daftar.
 * @param {HTMLElement} li - <li> yang akan diganti.
 * @param {Task} task
 * @param {{ editing?: boolean, errorMessage?: string | null }} [options]
 * @returns {HTMLElement | null} <li> baru yang terpasang, atau null bila gagal.
 */
function replaceTaskItem(li, task, options) {
  const next = renderTaskItem(task, options);
  if (li.parentNode) {
    li.parentNode.replaceChild(next, li);
    return next;
  }
  return null;
}

/**
 * Memasuki mode edit untuk sebuah task: tukar <li> dengan versi edit,
 * lalu fokuskan input edit (caret di akhir teks).
 * @param {HTMLElement} li
 * @param {Task} task
 * @param {string | null} [errorMessage]
 */
function enterEditMode(li, task, errorMessage = null) {
  const next = replaceTaskItem(li, task, { editing: true, errorMessage });
  if (!next) return;
  const input = next.querySelector('[data-action="edit-input"]');
  if (input && typeof input.focus === 'function') {
    input.focus();
    // Letakkan caret di akhir agar mudah mengedit.
    const len = input.value.length;
    if (typeof input.setSelectionRange === 'function') {
      input.setSelectionRange(len, len);
    }
  }
}

/**
 * Keluar dari mode edit tanpa perubahan: kembalikan <li> ke mode normal.
 * @param {HTMLElement} li
 * @param {Task} task
 */
function exitEditMode(li, task) {
  replaceTaskItem(li, task, { editing: false });
}

/**
 * Menyimpan hasil edit: validasi judul dari input edit.
 * Jika tidak valid, render ulang <li> dalam mode edit dengan pesan error.
 * Jika valid, perbarui judul via Store lalu persist + render penuh.
 * @param {HTMLElement} li
 * @param {Task} task
 */
function commitEdit(li, task) {
  const input = li.querySelector('[data-action="edit-input"]');
  const rawValue = input ? input.value : '';
  const title = typeof rawValue === 'string' ? rawValue.trim() : '';
  const result = validateTitle(title);

  if (!result.valid) {
    // Pertahankan nilai yang sedang diketik pengguna sambil menampilkan error.
    enterEditMode(li, { ...task, title: rawValue }, result.error);
    return;
  }

  updateTask(task.id, { title });
  persistAndRender();
}

/**
 * Handler klik terdelegasi pada #task-list.
 * Menentukan aksi dari atribut data-action pada elemen yang diklik.
 * @param {Event} event
 */
function handleListClick(event) {
  const target = event.target;
  if (!target || typeof target.closest !== 'function') return;

  const actionEl = target.closest('[data-action]');
  if (!actionEl) return;

  const resolved = resolveTaskItem(actionEl);
  if (!resolved) return;

  const { li, id } = resolved;
  const task = findTask(id);
  if (!task) return;

  const action = actionEl.dataset.action;

  switch (action) {
    case 'toggle': {
      updateTask(id, { completed: !task.completed });
      persistAndRender();
      break;
    }
    case 'delete': {
      const confirmed =
        typeof window !== 'undefined' && typeof window.confirm === 'function'
          ? window.confirm(`Hapus tugas "${task.title}"?`)
          : true;
      if (confirmed) {
        deleteTask(id);
        persistAndRender();
      }
      break;
    }
    case 'edit': {
      enterEditMode(li, task);
      break;
    }
    case 'save': {
      commitEdit(li, task);
      break;
    }
    case 'cancel': {
      exitEditMode(li, task);
      break;
    }
    default:
      break;
  }
}

/**
 * Handler change terdelegasi pada #task-list — menangani toggle lewat
 * perubahan state checkbox (keyboard/space), melengkapi handler klik.
 * @param {Event} event
 */
function handleListChange(event) {
  const target = event.target;
  if (!target || target.dataset == null || target.dataset.action !== 'toggle') {
    return;
  }
  const resolved = resolveTaskItem(target);
  if (!resolved) return;
  const task = findTask(resolved.id);
  if (!task) return;
  updateTask(resolved.id, { completed: !task.completed });
  persistAndRender();
}

/**
 * Handler keydown terdelegasi pada #task-list untuk input mode edit:
 *   Enter → simpan, Escape → batal.
 * @param {KeyboardEvent} event
 */
function handleListKeydown(event) {
  const target = event.target;
  if (!target || target.dataset == null || target.dataset.action !== 'edit-input') {
    return;
  }

  const resolved = resolveTaskItem(target);
  if (!resolved) return;
  const { li, id } = resolved;
  const task = findTask(id);
  if (!task) return;

  if (event.key === 'Enter') {
    event.preventDefault();
    commitEdit(li, task);
  } else if (event.key === 'Escape') {
    event.preventDefault();
    exitEditMode(li, task);
  }
}

// ---------------------------------------------------------------------------
// Filter bar — pilih filter (event delegation)
// ---------------------------------------------------------------------------

/**
 * Handler klik terdelegasi pada #filter-bar.
 * @param {Event} event
 */
function handleFilterClick(event) {
  const target = event.target;
  if (!target || typeof target.closest !== 'function') return;

  const btn = target.closest('.filter-btn[data-filter]');
  if (!btn) return;

  setFilter(btn.dataset.filter);
  renderFilter();
  renderTaskList();
}

// ---------------------------------------------------------------------------
// Wiring + inisialisasi
// ---------------------------------------------------------------------------

/**
 * Mengikat seluruh event handler ke container yang stabil.
 * Menggunakan event delegation sehingga tetap aktif setelah re-render.
 */
export function bindEvents() {
  const form = byId(TASK_FORM_ID);
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }

  const list = byId(TASK_LIST_ID);
  if (list) {
    list.addEventListener('click', handleListClick);
    list.addEventListener('change', handleListChange);
    list.addEventListener('keydown', handleListKeydown);
  }

  const filterBar = byId(FILTER_BAR_ID);
  if (filterBar) {
    filterBar.addEventListener('click', handleFilterClick);
  }
}

/**
 * Inisialisasi aplikasi: muat data, tangani kegagalan muat, sinkronkan banner
 * ketersediaan storage, ikat event, lalu render ulang penuh.
 */
export function init() {
  const loadResult = loadFromStorage();
  if (!loadResult || loadResult.ok === false) {
    showLoadError();
  }
  updateStorageBanner();
  bindEvents();
  renderAll();
}

// Jalankan inisialisasi. Karena app.js dimuat sebagai module di akhir <body>,
// DOM sudah tersedia. Jika dokumen masih loading (mis. skrip di <head>),
// tunggu DOMContentLoaded.
if (typeof document !== 'undefined' && document) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
}
