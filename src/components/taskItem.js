// taskItem.js — Single Task_Item in normal and edit mode
//
// Pendekatan komponen: fungsi `renderTaskItem(task, options)` mengembalikan
// sebuah HTMLElement `<li>` (bukan string HTML). Dengan membuat node DOM
// langsung dan mengisi teks lewat `textContent`, judul task aman dari HTML
// injection tanpa perlu escaping manual.
//
// Kontrak data-attribute & class (dipakai oleh app.js untuk event delegation):
//   - <li> memiliki `data-id="<task.id>"` dan class `task-item`
//     (ditambah class `completed` bila task selesai).
//   - Setiap tombol aksi memiliki `data-action`:
//       "toggle" | "edit" | "delete"            → mode normal
//       "save"   | "cancel"                     → mode edit
//   - Input edit memiliki class `task-item__edit-input` dan `data-action="edit-input"`.
//   - Judul teks memiliki class `task-item__title`
//     (strikethrough di-styling lewat class `completed` pada <li>, task 8.1).
//   - Pesan error inline (mode edit) memiliki class `task-item__error`.

const MAX_TITLE_LENGTH = 50;

/**
 * Me-render satu Task_Item sebagai elemen <li>.
 *
 * @param {Task} task - Objek task { id, title, completed, createdAt }.
 * @param {{ editing?: boolean, errorMessage?: string | null }} [options]
 *   - editing: true untuk menampilkan mode edit (default false).
 *   - errorMessage: pesan error validasi inline yang ditampilkan di mode edit.
 * @returns {HTMLLIElement}
 */
export function renderTaskItem(task, options = {}) {
  const { editing = false, errorMessage = null } = options;

  const li = document.createElement('li');
  li.className = 'task-item';
  li.dataset.id = task.id;
  if (task.completed) {
    li.classList.add('completed');
  }

  if (editing) {
    renderEditMode(li, task, errorMessage);
  } else {
    renderNormalMode(li, task);
  }

  return li;
}

/**
 * Mengisi <li> dengan tampilan mode normal:
 * tombol/checkbox selesai, judul, tombol edit, tombol hapus.
 * @param {HTMLLIElement} li
 * @param {Task} task
 */
function renderNormalMode(li, task) {
  // Checkbox toggle status selesai
  const toggle = document.createElement('input');
  toggle.type = 'checkbox';
  toggle.className = 'task-item__toggle';
  toggle.dataset.action = 'toggle';
  toggle.checked = task.completed;
  toggle.setAttribute(
    'aria-label',
    task.completed ? 'Tandai belum selesai' : 'Tandai selesai'
  );

  // Judul task
  const title = document.createElement('span');
  title.className = 'task-item__title';
  title.textContent = task.title;

  // Tombol edit
  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'task-item__edit-btn';
  editBtn.dataset.action = 'edit';
  editBtn.textContent = 'Edit';
  editBtn.setAttribute('aria-label', `Edit tugas: ${task.title}`);

  // Tombol hapus
  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'task-item__delete-btn';
  deleteBtn.dataset.action = 'delete';
  deleteBtn.textContent = 'Hapus';
  deleteBtn.setAttribute('aria-label', `Hapus tugas: ${task.title}`);

  li.append(toggle, title, editBtn, deleteBtn);
}

/**
 * Mengisi <li> dengan tampilan mode edit:
 * input teks terisi judul saat ini, tombol simpan, tombol batal,
 * dan area pesan error inline.
 * @param {HTMLLIElement} li
 * @param {Task} task
 * @param {string | null} errorMessage
 */
function renderEditMode(li, task, errorMessage) {
  li.classList.add('task-item--editing');

  // Input teks edit (maxlength 50, terisi judul saat ini)
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-item__edit-input';
  input.dataset.action = 'edit-input';
  input.maxLength = MAX_TITLE_LENGTH;
  input.value = task.title;
  input.setAttribute('aria-label', 'Edit judul tugas');

  // Tombol simpan
  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'task-item__save-btn';
  saveBtn.dataset.action = 'save';
  saveBtn.textContent = 'Simpan';

  // Tombol batal
  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'task-item__cancel-btn';
  cancelBtn.dataset.action = 'cancel';
  cancelBtn.textContent = 'Batal';

  li.append(input, saveBtn, cancelBtn);

  // Pesan error inline (hanya jika ada)
  const error = document.createElement('p');
  error.className = 'task-item__error error-message';
  error.setAttribute('role', 'alert');
  error.setAttribute('aria-live', 'polite');
  if (errorMessage) {
    error.textContent = errorMessage;
    input.setAttribute('aria-invalid', 'true');
  } else {
    error.hidden = true;
  }
  li.append(error);
}
