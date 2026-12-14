// app.unit.test.js — Unit (integration-style) test untuk Controller app.js (task 7.3)
// Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 3.1, 3.3, 4.2, 4.3, 4.4, 5.2, 5.3, 5.5, 5.6, 5.7, 6.3, 6.4, 6.5
//
// Test ini memverifikasi wiring Controller end-to-end memakai store/renderer/
// komponen asli (integrasi), sehingga yang dicek adalah pembaruan DOM nyata.
//
// Catatan penting soal cara import app.js:
//   app.js menjalankan init() secara otomatis saat di-import (ia mengecek
//   document.readyState lalu memanggil init() langsung atau pada
//   DOMContentLoaded). app.js juga mengimpor store.js yang menyimpan state di
//   level modul. Agar setiap test deterministik dan terisolasi, kita:
//     1) pasang markup #app segar ke document.body,
//     2) localStorage.clear(),
//     3) vi.resetModules() lalu `await import('./app.js')` sehingga graf modul
//        baru (state store baru) terikat ke DOM baru dan init() berjalan.
//   window.confirm di-mock per test untuk kasus hapus.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/** Markup #app ringkas — salinan trimmed dari index.html (elemen yang dipakai app). */
const APP_MARKUP = `
  <div id="app">
    <div id="notification-banner" class="notification-banner" role="alert" aria-live="polite" hidden></div>
    <main>
      <section id="task-form-section" aria-label="Tambah tugas baru">
        <form id="task-form" novalidate>
          <div class="form-group">
            <label for="task-input" class="visually-hidden">Judul tugas baru</label>
            <input type="text" id="task-input" name="task-input" maxlength="200" autocomplete="off" aria-describedby="task-input-error" />
            <button type="submit" id="add-task-btn">Tambah</button>
          </div>
          <p id="task-input-error" class="error-message" role="alert" aria-live="polite" hidden></p>
        </form>
      </section>
      <section id="filter-bar-section" aria-label="Filter tugas">
        <div id="filter-bar" role="tablist">
          <button type="button" class="filter-btn active" data-filter="all" role="tab" aria-selected="true">Semua</button>
          <button type="button" class="filter-btn" data-filter="active" role="tab" aria-selected="false">Belum Selesai</button>
          <button type="button" class="filter-btn" data-filter="completed" role="tab" aria-selected="false">Selesai</button>
        </div>
      </section>
      <section id="summary-section" aria-label="Ringkasan tugas">
        <div id="task-summary"></div>
      </section>
      <section id="task-list-section" aria-label="Daftar tugas">
        <ul id="task-list" role="list"></ul>
      </section>
    </main>
    <div id="toast-container" aria-live="assertive" aria-atomic="true"></div>
  </div>
`;

// ---------------------------------------------------------------------------
// Helpers DOM
// ---------------------------------------------------------------------------

function input() {
  return document.getElementById('task-input');
}
function form() {
  return document.getElementById('task-form');
}
function formError() {
  return document.getElementById('task-input-error');
}
function list() {
  return document.getElementById('task-list');
}
/** Hanya <li> task nyata (punya data-id), bukan empty-state. */
function taskItems() {
  return Array.from(list().querySelectorAll('li[data-id]'));
}
function filterBtn(filter) {
  return document.querySelector(`.filter-btn[data-filter="${filter}"]`);
}

/** Submit form tambah dengan nilai tertentu. */
function submitAdd(value) {
  input().value = value;
  form().dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
}

/** Tambah task valid lalu kembalikan <li>-nya (paling atas = terbaru). */
function addTaskReturningItem(title) {
  submitAdd(title);
  return list().querySelector(`li[data-id] .task-item__title`)
    ? taskItems().find((li) => li.querySelector('.task-item__title').textContent === title)
    : null;
}

/**
 * Impor ulang app.js dengan graf modul & DOM segar.
 * Memastikan init() otomatis berjalan dan handler terikat ke DOM baru.
 */
async function freshImport() {
  document.body.innerHTML = APP_MARKUP;
  localStorage.clear();
  vi.resetModules();
  await import('./app.js');
}

beforeEach(async () => {
  // Default: confirm mengembalikan true (akan di-override per kasus hapus).
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  await freshImport();
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  localStorage.clear();
});

// ---------------------------------------------------------------------------
// Tambah task
// ---------------------------------------------------------------------------

describe('app.js — tambah task (Requirements 1.2, 1.3, 1.4, 1.5, 1.6, 1.7)', () => {
  it('tambah task valid → task muncul di daftar dan form dikosongkan', () => {
    expect(taskItems()).toHaveLength(0);

    submitAdd('Beli susu');

    const items = taskItems();
    expect(items).toHaveLength(1);
    expect(items[0].querySelector('.task-item__title').textContent).toBe('Beli susu');
    // Form dikosongkan setelah berhasil menambah.
    expect(input().value).toBe('');
    // Tidak ada pesan error.
    expect(formError().hidden).toBe(true);
  });

  it('tambah task kosong → pesan error muncul, daftar tidak berubah (Requirement 1.5)', () => {
    expect(taskItems()).toHaveLength(0);

    submitAdd('   '); // whitespace-only dianggap kosong

    // Pesan error tampil (tidak hidden) dengan teks.
    expect(formError().hidden).toBe(false);
    expect(formError().textContent.length).toBeGreaterThan(0);
    // Daftar tetap kosong — tidak ada <li> task yang ditambahkan.
    expect(taskItems()).toHaveLength(0);
  });

  it('tambah task terlalu pendek (< 3 karakter) → pesan error muncul, daftar tidak berubah (Requirement 1.6)', () => {
    expect(taskItems()).toHaveLength(0);

    submitAdd('ab'); // 2 karakter setelah trim → di bawah minimum 3

    // Pesan error tampil (tidak hidden) dengan teks.
    expect(formError().hidden).toBe(false);
    expect(formError().textContent.length).toBeGreaterThan(0);
    // Daftar tetap kosong — penambahan ditolak.
    expect(taskItems()).toHaveLength(0);
  });

  it('tambah task terlalu panjang (> 50 karakter) → pesan error muncul, daftar tidak berubah (Requirement 1.7)', () => {
    expect(taskItems()).toHaveLength(0);

    submitAdd('a'.repeat(51)); // 51 karakter setelah trim → melebihi maksimum 50

    // Pesan error tampil (tidak hidden) dengan teks.
    expect(formError().hidden).toBe(false);
    expect(formError().textContent.length).toBeGreaterThan(0);
    // Daftar tetap kosong — penambahan ditolak.
    expect(taskItems()).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Toggle status
// ---------------------------------------------------------------------------

describe('app.js — toggle status (Requirements 3.1, 3.3)', () => {
  it('toggle task → status berubah dan UI diperbarui (class completed)', () => {
    submitAdd('Tugas toggle');
    const li = taskItems()[0];
    expect(li.classList.contains('completed')).toBe(false);

    const checkbox = li.querySelector('[data-action="toggle"]');
    // Simulasikan perubahan checkbox (change event).
    checkbox.checked = true;
    checkbox.dispatchEvent(new window.Event('change', { bubbles: true }));

    // Setelah re-render, item terbaru mencerminkan completed = true.
    const updated = taskItems()[0];
    expect(updated.classList.contains('completed')).toBe(true);
    expect(updated.querySelector('[data-action="toggle"]').checked).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Hapus task
// ---------------------------------------------------------------------------

describe('app.js — hapus task (Requirements 4.2, 4.3, 4.4)', () => {
  it('hapus dengan konfirmasi → task hilang', () => {
    window.confirm.mockReturnValue(true);
    submitAdd('Tugas dihapus');
    expect(taskItems()).toHaveLength(1);

    const deleteBtn = taskItems()[0].querySelector('[data-action="delete"]');
    deleteBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    expect(window.confirm).toHaveBeenCalled();
    expect(taskItems()).toHaveLength(0);
  });

  it('hapus lalu dibatalkan → task tetap ada', () => {
    window.confirm.mockReturnValue(false);
    submitAdd('Tugas bertahan');
    expect(taskItems()).toHaveLength(1);

    const deleteBtn = taskItems()[0].querySelector('[data-action="delete"]');
    deleteBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    expect(window.confirm).toHaveBeenCalled();
    expect(taskItems()).toHaveLength(1);
    expect(taskItems()[0].querySelector('.task-item__title').textContent).toBe('Tugas bertahan');
  });
});

// ---------------------------------------------------------------------------
// Edit task
// ---------------------------------------------------------------------------

describe('app.js — edit task (Requirements 5.2, 5.3, 5.5, 5.6, 5.7)', () => {
  it('klik edit → <li> masuk mode edit (input edit tersedia)', () => {
    submitAdd('Judul awal');
    const li = taskItems()[0];
    li.querySelector('[data-action="edit"]').dispatchEvent(
      new window.MouseEvent('click', { bubbles: true })
    );

    const editInput = taskItems()[0].querySelector('[data-action="edit-input"]');
    expect(editInput).not.toBeNull();
    expect(editInput.value).toBe('Judul awal');
  });

  it('simpan edit valid → judul berubah & kembali ke mode normal', () => {
    submitAdd('Judul awal');
    taskItems()[0]
      .querySelector('[data-action="edit"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const editInput = taskItems()[0].querySelector('[data-action="edit-input"]');
    editInput.value = 'Judul baru';
    taskItems()[0]
      .querySelector('[data-action="save"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const li = taskItems()[0];
    // Kembali ke mode normal: tidak ada input edit, judul diperbarui.
    expect(li.querySelector('[data-action="edit-input"]')).toBeNull();
    expect(li.querySelector('.task-item__title').textContent).toBe('Judul baru');
  });

  it('simpan edit kosong → error tampil & tetap di mode edit', () => {
    submitAdd('Judul awal');
    taskItems()[0]
      .querySelector('[data-action="edit"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const editInput = taskItems()[0].querySelector('[data-action="edit-input"]');
    editInput.value = '   '; // kosong setelah trim
    taskItems()[0]
      .querySelector('[data-action="save"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const li = taskItems()[0];
    // Masih mode edit (input edit masih ada) dengan pesan error inline.
    expect(li.querySelector('[data-action="edit-input"]')).not.toBeNull();
    const err = li.querySelector('.task-item__error');
    expect(err).not.toBeNull();
    expect(err.textContent.length).toBeGreaterThan(0);
  });

  it('simpan edit terlalu pendek (< 3 karakter) → error tampil & tetap di mode edit (Requirement 5.6)', () => {
    submitAdd('Judul awal');
    taskItems()[0]
      .querySelector('[data-action="edit"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const editInput = taskItems()[0].querySelector('[data-action="edit-input"]');
    editInput.value = 'ab'; // 2 karakter setelah trim → di bawah minimum 3
    taskItems()[0]
      .querySelector('[data-action="save"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const li = taskItems()[0];
    // Masih mode edit (input edit masih ada) dengan pesan error inline.
    expect(li.querySelector('[data-action="edit-input"]')).not.toBeNull();
    const err = li.querySelector('.task-item__error');
    expect(err).not.toBeNull();
    expect(err.textContent.length).toBeGreaterThan(0);
  });

  it('simpan edit terlalu panjang (> 50 karakter) → error tampil & tetap di mode edit (Requirement 5.7)', () => {
    submitAdd('Judul awal');
    taskItems()[0]
      .querySelector('[data-action="edit"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const editInput = taskItems()[0].querySelector('[data-action="edit-input"]');
    editInput.value = 'a'.repeat(51); // 51 karakter setelah trim → melebihi maksimum 50
    taskItems()[0]
      .querySelector('[data-action="save"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const li = taskItems()[0];
    // Masih mode edit (input edit masih ada) dengan pesan error inline.
    expect(li.querySelector('[data-action="edit-input"]')).not.toBeNull();
    const err = li.querySelector('.task-item__error');
    expect(err).not.toBeNull();
    expect(err.textContent.length).toBeGreaterThan(0);
  });

  it('Escape pada input edit → mode edit tutup, judul tidak berubah', () => {
    submitAdd('Judul tetap');
    taskItems()[0]
      .querySelector('[data-action="edit"]')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    const editInput = taskItems()[0].querySelector('[data-action="edit-input"]');
    editInput.value = 'Perubahan yang dibatalkan';
    editInput.dispatchEvent(
      new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );

    const li = taskItems()[0];
    expect(li.querySelector('[data-action="edit-input"]')).toBeNull();
    expect(li.querySelector('.task-item__title').textContent).toBe('Judul tetap');
  });
});

// ---------------------------------------------------------------------------
// Filter
// ---------------------------------------------------------------------------

describe('app.js — filter (Requirements 6.3, 6.4, 6.5)', () => {
  it('pilih filter → hanya task sesuai kriteria yang tampil', () => {
    // Tambah dua task: satu akan diselesaikan, satu tetap aktif.
    submitAdd('Task aktif');
    submitAdd('Task selesai'); // ini di index 0 (terbaru)

    // Selesaikan "Task selesai".
    const selesaiLi = taskItems().find(
      (li) => li.querySelector('.task-item__title').textContent === 'Task selesai'
    );
    const cb = selesaiLi.querySelector('[data-action="toggle"]');
    cb.checked = true;
    cb.dispatchEvent(new window.Event('change', { bubbles: true }));

    // Filter: completed → hanya "Task selesai".
    filterBtn('completed').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    let titles = taskItems().map((li) => li.querySelector('.task-item__title').textContent);
    expect(titles).toEqual(['Task selesai']);

    // Filter: active → hanya "Task aktif".
    filterBtn('active').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    titles = taskItems().map((li) => li.querySelector('.task-item__title').textContent);
    expect(titles).toEqual(['Task aktif']);

    // Filter: all → kedua task tampil.
    filterBtn('all').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    titles = taskItems()
      .map((li) => li.querySelector('.task-item__title').textContent)
      .sort();
    expect(titles).toEqual(['Task aktif', 'Task selesai']);
  });
});
