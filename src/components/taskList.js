// taskList.js — Renders the full list of Task_Items or empty-state message
//
// Public API:
//   renderTaskList(tasks, filter) -> DocumentFragment
//
// Contract / design decision:
//   renderTaskList does NOT mutate the #task-list <ul> directly. Instead it
//   builds and returns a DocumentFragment containing the <li> elements (one per
//   filtered task) or, when the filtered result is empty, a single empty-state
//   <li>. The renderer (renderer.js) is responsible for clearing #task-list and
//   appending this fragment. This keeps the component pure and easy to test.
//
// Requirements: 2.1 (tampilkan seluruh Task), 2.2 (pesan kosong jika tidak ada
// Task), 6.6 (pesan kosong menyebutkan nama Filter aktif).

import { renderTaskItem } from './taskItem.js';

/**
 * Filter nilai yang valid.
 * @typedef {'all' | 'active' | 'completed'} Filter
 */

/**
 * Pesan empty-state per filter. Untuk 'all' tidak bergantung pada filter
 * (daftar benar-benar kosong), sedangkan 'active'/'completed' menyebutkan
 * kondisi filter aktif sesuai Requirement 6.6.
 * @type {Record<Filter, string>}
 */
const EMPTY_MESSAGES = {
  all: 'Belum ada tugas. Tambahkan tugas pertamamu!',
  active: 'Tidak ada tugas yang belum selesai',
  completed: 'Tidak ada tugas yang selesai',
};

/**
 * Terapkan filter ke array task.
 * @param {Array<{completed: boolean}>} tasks
 * @param {Filter} filter
 * @returns {Array} subset task sesuai kriteria filter
 */
function applyFilter(tasks, filter) {
  switch (filter) {
    case 'active':
      return tasks.filter((task) => task.completed === false);
    case 'completed':
      return tasks.filter((task) => task.completed === true);
    case 'all':
    default:
      return tasks.slice();
  }
}

/**
 * Buat elemen <li> empty-state dengan pesan sesuai filter aktif.
 * @param {Filter} filter
 * @returns {HTMLLIElement}
 */
function createEmptyStateItem(filter) {
  const li = document.createElement('li');
  li.className = 'task-list-empty';
  li.setAttribute('role', 'status');
  li.textContent = EMPTY_MESSAGES[filter] ?? EMPTY_MESSAGES.all;
  return li;
}

/**
 * Normalisasi hasil renderTaskItem menjadi Node DOM.
 * taskItem.js (task 5.2) dapat mengembalikan sebuah elemen <li> atau string
 * HTML. Kita dukung keduanya agar tidak terkopling erat dengan implementasi.
 * @param {Node|string} rendered
 * @returns {Node}
 */
function toNode(rendered) {
  if (rendered instanceof Node) {
    return rendered;
  }
  // Asumsi: string HTML yang mewakili satu <li>. Bungkus & ambil anak pertama.
  const template = document.createElement('template');
  template.innerHTML = String(rendered).trim();
  return template.content.firstChild ?? document.createTextNode('');
}

/**
 * Render daftar Task_Item sesuai filter aktif.
 *
 * @param {Array<{id: string, title: string, completed: boolean, createdAt: number}>} tasks
 *   Daftar task (urutan terbaru di index 0 — urutan dipertahankan apa adanya).
 * @param {Filter} [filter='all'] Filter aktif.
 * @returns {DocumentFragment} Fragment berisi <li> task atau <li> empty-state.
 */
export function renderTaskList(tasks = [], filter = 'all') {
  const fragment = document.createDocumentFragment();
  const list = Array.isArray(tasks) ? tasks : [];
  const visible = applyFilter(list, filter);

  if (visible.length === 0) {
    fragment.appendChild(createEmptyStateItem(filter));
    return fragment;
  }

  for (const task of visible) {
    fragment.appendChild(toNode(renderTaskItem(task)));
  }

  return fragment;
}
