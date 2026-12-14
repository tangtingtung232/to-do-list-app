// filterBar.js — Filter tabs (All / Active / Completed) with active indicator

/**
 * Definisi tombol filter yang tersedia.
 * Nilai `filter` harus cocok dengan AppState.filter ('all' | 'active' | 'completed').
 * @type {{ filter: 'all' | 'active' | 'completed', label: string }[]}
 */
const FILTERS = [
  { filter: 'all', label: 'Semua' },
  { filter: 'active', label: 'Belum Selesai' },
  { filter: 'completed', label: 'Selesai' },
];

/**
 * Me-render (atau memperbarui) filter bar di dalam container, dan menandai
 * tombol yang sesuai `activeFilter` sebagai aktif untuk indikasi visual.
 *
 * Jika container belum memiliki tombol filter (mis. dibuat secara dinamis),
 * fungsi ini akan membangun markup yang sama persis dengan yang ada di
 * `index.html` (class, data-filter, role, aria-selected). Jika tombol sudah ada
 * (markup statis), fungsi hanya memperbarui status aktifnya.
 *
 * @param {HTMLElement} container - Elemen pembungkus tombol filter (#filter-bar).
 * @param {'all' | 'active' | 'completed'} activeFilter - Filter yang sedang aktif.
 */
export function renderFilterBar(container, activeFilter) {
  if (!container) return;

  let buttons = container.querySelectorAll('.filter-btn');

  // Bangun markup bila tombol belum ada (mis. container kosong).
  if (buttons.length === 0) {
    container.setAttribute('role', 'tablist');
    for (const { filter, label } of FILTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      btn.dataset.filter = filter;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', 'false');
      btn.textContent = label;
      container.appendChild(btn);
    }
    buttons = container.querySelectorAll('.filter-btn');
  }

  // Perbarui status aktif pada setiap tombol.
  for (const btn of buttons) {
    const isActive = btn.dataset.filter === activeFilter;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  }
}
