// renderer.js — Orchestrates full DOM re-render from current Store state
//
// Lapisan View dalam arsitektur MVC. Renderer membaca state terkini dari Store
// dan mendelegasikan rendering ke komponen. Renderer TIDAK pernah mengubah
// state secara langsung — alur data tetap unidirectional
// (app.js → store.js → renderer.js → DOM).
//
// Konvensi "render-on-every-change": setiap perubahan state memanggil
// renderAll() (atau fungsi render tertarget) untuk melakukan render ulang penuh,
// bukan patch DOM parsial.
//
// Semua pencarian DOM dijaga (guarded) agar fungsi no-op dengan aman ketika
// elemen tidak tersedia (mis. di lingkungan test jsdom tanpa markup lengkap).

import { getTasks, getFilter, isStorageAvailable } from './store.js';
import { renderTaskForm } from './components/taskForm.js';
import { renderTaskItem } from './components/taskItem.js';
import { renderTaskList as renderTaskListComponent } from './components/taskList.js';
import { renderFilterBar } from './components/filterBar.js';
import { renderSummary as renderSummaryComponent } from './components/summary.js';

// Hindari peringatan lint "unused import" sekaligus memperjelas bahwa renderer
// bersandar pada komponen taskItem (digunakan secara tidak langsung oleh
// taskList, dan di-expose untuk render tertarget jika dibutuhkan kelak).
void renderTaskItem;

/** @type {string} Kontrak ID DOM — lihat index.html. */
const TASK_FORM_SECTION_ID = 'task-form-section';
const TASK_LIST_ID = 'task-list';
const TASK_SUMMARY_ID = 'task-summary';
const FILTER_BAR_ID = 'filter-bar';
const NOTIFICATION_BANNER_ID = 'notification-banner';
const TOAST_CONTAINER_ID = 'toast-container';

/** Durasi tampil toast sebelum dihapus otomatis (ms). */
const TOAST_DURATION_MS = 4000;

/** Pesan peringatan ketika localStorage tidak tersedia. */
const STORAGE_UNAVAILABLE_MESSAGE =
  'Penyimpanan tidak tersedia. Data tidak akan tersimpan setelah halaman ditutup.';

/** Pesan error ketika data tugas gagal dimuat dari localStorage. */
const LOAD_ERROR_MESSAGE = 'Data tugas tidak dapat dimuat.';

/**
 * Helper aman untuk mengambil elemen berdasarkan id.
 * Mengembalikan null bila `document` tidak tersedia atau elemen tidak ada.
 * @param {string} id
 * @returns {HTMLElement | null}
 */
function byId(id) {
  if (typeof document === 'undefined' || !document) return null;
  return document.getElementById(id);
}

/**
 * Me-render (memastikan) Task_Form berada di dalam section-nya.
 * Dipakai renderAll agar form selalu tersedia; no-op jika section tidak ada.
 */
export function renderTaskForm_() {
  const container = byId(TASK_FORM_SECTION_ID);
  if (!container) return;
  renderTaskForm(container);
}

/**
 * Me-render indikator filter aktif ke dalam #filter-bar
 * berdasarkan filter yang sedang aktif di Store.
 */
export function renderFilter() {
  const container = byId(FILTER_BAR_ID);
  if (!container) return;
  renderFilterBar(container, getFilter());
}

/**
 * Me-render hanya daftar Task_Item sesuai filter aktif.
 * Membaca tasks + filter dari Store, meminta fragment dari komponen taskList,
 * lalu mengganti isi #task-list dengan fragment tersebut (full re-render).
 */
export function renderTaskList() {
  const listEl = byId(TASK_LIST_ID);
  if (!listEl) return;

  const fragment = renderTaskListComponent(getTasks(), getFilter());

  // Kosongkan daftar lalu pasang fragment baru (tanpa patch parsial).
  listEl.replaceChildren();
  listEl.appendChild(fragment);
}

/**
 * Me-render hanya ringkasan status (total + belum selesai) ke #task-summary.
 */
export function renderSummary() {
  const container = byId(TASK_SUMMARY_ID);
  if (!container) return;
  renderSummaryComponent(container, getTasks());
}

/**
 * Me-render ulang seluruh UI dari state Store saat ini.
 * Menjalankan render filter, daftar task, dan ringkasan sekaligus, serta
 * memastikan Task_Form tersedia dan banner peringatan localStorage ter-update.
 */
export function renderAll() {
  renderTaskForm_();
  renderFilter();
  renderTaskList();
  renderSummary();
  updateStorageBanner();
}

// ---------------------------------------------------------------------------
// Error / warning UI
// ---------------------------------------------------------------------------

/**
 * Menampilkan pesan pada banner notifikasi atas (#notification-banner).
 * @param {string} message
 */
function showBanner(message) {
  const banner = byId(NOTIFICATION_BANNER_ID);
  if (!banner) return;
  banner.textContent = message;
  banner.hidden = false;
}

/**
 * Menyembunyikan dan mengosongkan banner notifikasi atas.
 */
function hideBanner() {
  const banner = byId(NOTIFICATION_BANNER_ID);
  if (!banner) return;
  banner.textContent = '';
  banner.hidden = true;
}

/**
 * Menampilkan banner peringatan localStorage tidak tersedia.
 * Alias eksplisit untuk dipanggil saat inisialisasi App.
 */
export function showStorageBanner() {
  showBanner(STORAGE_UNAVAILABLE_MESSAGE);
}

/**
 * Menyinkronkan banner peringatan dengan status ketersediaan localStorage:
 * tampilkan peringatan bila tidak tersedia, sembunyikan bila tersedia.
 */
export function updateStorageBanner() {
  if (!isStorageAvailable()) {
    showBanner(STORAGE_UNAVAILABLE_MESSAGE);
  } else {
    hideBanner();
  }
}

/**
 * Menampilkan pesan error "data tugas tidak dapat dimuat" di area utama.
 * Menggunakan banner notifikasi atas agar terlihat jelas oleh pengguna.
 */
export function showLoadError() {
  showBanner(LOAD_ERROR_MESSAGE);
}

/**
 * Menampilkan toast sementara di #toast-container untuk error operasi
 * (mis. gagal menyimpan / toggle). Toast dihapus otomatis setelah beberapa
 * detik. No-op jika container tidak tersedia.
 * @param {string} message
 * @returns {HTMLElement | null} Elemen toast yang dibuat, atau null bila no-op.
 */
export function showToast(message) {
  const container = byId(TOAST_CONTAINER_ID);
  if (!container) return null;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  toast.textContent = message;

  container.appendChild(toast);

  // Hapus otomatis setelah durasi tampil.
  if (typeof setTimeout === 'function') {
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, TOAST_DURATION_MS);
  }

  return toast;
}
