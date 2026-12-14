// renderer.unit.test.js — Unit tests for renderer.js (task 6.2)
// Requirements: 2.5 (banner localStorage tidak tersedia), 7.3 (gagal muat data)
//
// Strategi: mock './store.js' agar getTasks/getFilter/isStorageAvailable dapat
// dikontrol per test. Komponen (taskList, summary, filterBar, taskForm,
// taskItem) tetap memakai implementasi aslinya sehingga kita memverifikasi
// orkestrasi renderAll terhadap DOM nyata (jsdom).

import { describe, it, expect, beforeEach, vi } from 'vitest';

// --- Mock store.js dengan state yang dapat dikontrol per test -------------
const storeState = {
  tasks: [],
  filter: 'all',
  storageAvailable: true,
};

vi.mock('./store.js', () => ({
  getTasks: () => storeState.tasks.slice(),
  getFilter: () => storeState.filter,
  isStorageAvailable: () => storeState.storageAvailable,
}));

import {
  renderAll,
  renderTaskList,
  renderSummary,
  renderFilter,
  updateStorageBanner,
  showStorageBanner,
  showLoadError,
} from './renderer.js';

/** Markup minimal yang mencerminkan #app di index.html. */
const APP_MARKUP = `
  <div id="app">
    <div id="notification-banner" class="notification-banner" role="alert" aria-live="polite" hidden></div>
    <main>
      <section id="task-form-section" aria-label="Tambah tugas baru"></section>
      <section id="filter-bar-section" aria-label="Filter tugas">
        <div id="filter-bar" role="tablist">
          <button type="button" class="filter-btn active" data-filter="all" role="tab" aria-selected="true">Semua</button>
          <button type="button" class="filter-btn" data-filter="active" role="tab" aria-selected="false">Belum Selesai</button>
          <button type="button" class="filter-btn" data-filter="completed" role="tab" aria-selected="false">Selesai</button>
        </div>
      </section>
      <section id="summary-section"><div id="task-summary"></div></section>
      <section id="task-list-section"><ul id="task-list" role="list"></ul></section>
    </main>
    <div id="toast-container" aria-live="assertive" aria-atomic="true"></div>
  </div>
`;

function makeTask(overrides = {}) {
  return {
    id: overrides.id ?? 'id-' + Math.random().toString(36).slice(2),
    title: overrides.title ?? 'Tugas',
    completed: overrides.completed ?? false,
    createdAt: overrides.createdAt ?? Date.now(),
  };
}

beforeEach(() => {
  document.body.innerHTML = APP_MARKUP;
  storeState.tasks = [];
  storeState.filter = 'all';
  storeState.storageAvailable = true;
});

describe('renderAll — memperbarui task list, summary, dan filter bar sekaligus (Req 2.5)', () => {
  it('merender task list, summary, dan menandai filter aktif dalam satu panggilan', () => {
    storeState.tasks = [
      makeTask({ id: 'a', title: 'Tugas A', completed: false }),
      makeTask({ id: 'b', title: 'Tugas B', completed: true }),
      makeTask({ id: 'c', title: 'Tugas C', completed: false }),
    ];
    storeState.filter = 'active';

    renderAll();

    // Task list: filter 'active' => hanya 2 task belum selesai (a, c).
    const items = document.querySelectorAll('#task-list .task-item');
    expect(items).toHaveLength(2);
    expect(Array.from(items).map((li) => li.dataset.id)).toEqual(['a', 'c']);

    // Summary: total 3, belum selesai 2.
    const summaryText = document.querySelector('#task-summary').textContent;
    expect(summaryText).toContain('Total: 3 tugas');
    expect(summaryText).toContain('Belum selesai: 2');

    // Filter bar: tombol 'active' ditandai aktif, lainnya tidak.
    const activeBtn = document.querySelector('#filter-bar .filter-btn[data-filter="active"]');
    const allBtn = document.querySelector('#filter-bar .filter-btn[data-filter="all"]');
    expect(activeBtn.classList.contains('active')).toBe(true);
    expect(activeBtn.getAttribute('aria-selected')).toBe('true');
    expect(allBtn.classList.contains('active')).toBe(false);
  });

  it('menampilkan empty-state pada task list saat tidak ada task', () => {
    storeState.tasks = [];
    storeState.filter = 'all';

    renderAll();

    const empty = document.querySelector('#task-list .task-list-empty');
    expect(empty).not.toBeNull();

    const summaryText = document.querySelector('#task-summary').textContent;
    expect(summaryText).toContain('Total: 0 tugas');
    expect(summaryText).toContain('Belum selesai: 0');
  });

  it('render tertarget konsisten: renderTaskList/renderSummary/renderFilter cocok dengan renderAll', () => {
    storeState.tasks = [makeTask({ id: 'x', title: 'X', completed: true })];
    storeState.filter = 'completed';

    renderTaskList();
    renderSummary();
    renderFilter();

    expect(document.querySelectorAll('#task-list .task-item')).toHaveLength(1);
    expect(document.querySelector('#task-summary').textContent).toContain('Total: 1 tugas');
    expect(
      document
        .querySelector('#filter-bar .filter-btn[data-filter="completed"]')
        .classList.contains('active')
    ).toBe(true);
  });
});

describe('banner localStorage tidak tersedia (Req 2.5)', () => {
  it('menampilkan banner peringatan saat storageAvailable = false', () => {
    storeState.storageAvailable = false;

    updateStorageBanner();

    const banner = document.getElementById('notification-banner');
    expect(banner.hidden).toBe(false);
    expect(banner.textContent.trim().length).toBeGreaterThan(0);
    expect(banner.textContent).toContain('Penyimpanan tidak tersedia');
  });

  it('menyembunyikan banner saat storageAvailable = true', () => {
    storeState.storageAvailable = true;

    // Pastikan banner awalnya terlihat lalu di-update menjadi tersembunyi.
    const banner = document.getElementById('notification-banner');
    banner.hidden = false;
    banner.textContent = 'sisa pesan';

    updateStorageBanner();

    expect(banner.hidden).toBe(true);
    expect(banner.textContent).toBe('');
  });

  it('renderAll ikut menyinkronkan banner sesuai status storage', () => {
    storeState.storageAvailable = false;

    renderAll();

    const banner = document.getElementById('notification-banner');
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain('Penyimpanan tidak tersedia');
  });

  it('showStorageBanner menampilkan pesan peringatan secara eksplisit', () => {
    showStorageBanner();

    const banner = document.getElementById('notification-banner');
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain('Penyimpanan tidak tersedia');
  });
});

describe('pesan "data tidak dapat dimuat" saat loadFromStorage gagal (Req 7.3)', () => {
  it('showLoadError menampilkan pesan gagal muat di banner', () => {
    showLoadError();

    const banner = document.getElementById('notification-banner');
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain('tidak dapat dimuat');
  });
});
