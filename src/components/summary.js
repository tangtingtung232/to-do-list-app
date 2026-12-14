// summary.js — Task count summary (total + incomplete)

/**
 * Menghitung ringkasan status dari Task_List.
 * Fungsi murni (pure): tidak menyentuh DOM maupun state, sehingga mudah diuji.
 * @param {Task[]} tasks
 * @returns {{ totalCount: number, incompleteCount: number }}
 */
export function computeSummary(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  const totalCount = list.length;
  const incompleteCount = list.filter((t) => !t.completed).length;
  return { totalCount, incompleteCount };
}

/**
 * Me-render ringkasan status (total task dan jumlah task belum selesai)
 * ke dalam container yang diberikan.
 * @param {HTMLElement} container - Elemen tujuan render (mis. #task-summary)
 * @param {Task[]} tasks - Daftar task saat ini
 */
export function renderSummary(container, tasks) {
  if (!container) return;

  const { totalCount, incompleteCount } = computeSummary(tasks);

  container.replaceChildren();

  const summaryEl = document.createElement('p');
  summaryEl.className = 'summary-text';

  const totalEl = document.createElement('span');
  totalEl.className = 'summary-total';
  totalEl.textContent = `Total: ${totalCount} tugas`;

  const separatorEl = document.createElement('span');
  separatorEl.className = 'summary-separator';
  separatorEl.setAttribute('aria-hidden', 'true');
  separatorEl.textContent = ' • ';

  const incompleteEl = document.createElement('span');
  incompleteEl.className = 'summary-incomplete';
  incompleteEl.textContent = `Belum selesai: ${incompleteCount}`;

  summaryEl.append(totalEl, separatorEl, incompleteEl);
  container.append(summaryEl);
}
