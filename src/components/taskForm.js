// taskForm.js — Task_Form: input + add button + inline error
//
// Komponen ini mengikuti kontrak DOM yang sudah ada di index.html:
//   - form      : id="task-form" (novalidate)
//   - input     : id="task-input" (maxlength=50, aria-describedby="task-input-error")
//   - tombol    : id="add-task-btn" (type="submit")
//   - error     : id="task-input-error" (class="error-message", hidden secara default)
//
// Pendekatan: renderTaskForm(container) menjamin markup tersedia di dalam
// container. Jika markup sudah ada (kasus index.html), elemen yang ada akan
// dipakai kembali. Jika belum ada, markup dibangun dengan ID/kelas/atribut
// yang sama agar styling dan wiring di app.js tetap konsisten.

// Konstanta kontrak DOM
const FORM_ID = 'task-form';
const INPUT_ID = 'task-input';
const BUTTON_ID = 'add-task-btn';
const ERROR_ID = 'task-input-error';
const MAX_LENGTH = 50;

/**
 * Membangun markup Task_Form ke dalam container jika belum ada.
 * Menggunakan ID/kelas/atribut yang sama seperti index.html.
 * @param {HTMLElement} container
 * @returns {HTMLFormElement}
 */
function buildForm(container) {
  const form = document.createElement('form');
  form.id = FORM_ID;
  form.setAttribute('novalidate', '');

  const group = document.createElement('div');
  group.className = 'form-group';

  const label = document.createElement('label');
  label.setAttribute('for', INPUT_ID);
  label.className = 'visually-hidden';
  label.textContent = 'Judul tugas baru';

  const input = document.createElement('input');
  input.type = 'text';
  input.id = INPUT_ID;
  input.name = INPUT_ID;
  input.placeholder = 'Tambahkan tugas baru...';
  input.maxLength = MAX_LENGTH;
  input.autocomplete = 'off';
  input.setAttribute('aria-describedby', ERROR_ID);

  const button = document.createElement('button');
  button.type = 'submit';
  button.id = BUTTON_ID;
  button.textContent = 'Tambah';

  group.appendChild(label);
  group.appendChild(input);
  group.appendChild(button);

  const error = document.createElement('p');
  error.id = ERROR_ID;
  error.className = 'error-message';
  error.setAttribute('role', 'alert');
  error.setAttribute('aria-live', 'polite');
  error.hidden = true;

  form.appendChild(group);
  form.appendChild(error);
  container.appendChild(form);

  return form;
}

/**
 * Mencari elemen input Task_Form.
 * @returns {HTMLInputElement | null}
 */
function getInputEl() {
  return document.getElementById(INPUT_ID);
}

/**
 * Mencari elemen pesan error inline Task_Form.
 * @returns {HTMLElement | null}
 */
function getErrorEl() {
  return document.getElementById(ERROR_ID);
}

/**
 * Memastikan Task_Form ter-render di dalam container.
 * Jika markup sudah ada (mis. dari index.html) elemen yang ada dipakai kembali;
 * jika belum ada, markup dibangun. Selalu memastikan maxlength=50 pada input.
 * @param {HTMLElement} container - Elemen yang menampung Task_Form
 * @returns {HTMLFormElement | null}
 */
export function renderTaskForm(container) {
  if (!container) return null;

  let form = document.getElementById(FORM_ID);
  if (!form || !container.contains(form)) {
    // Jika ada form di tempat lain, tetap bangun di container yang diminta
    form = container.querySelector(`#${FORM_ID}`) || buildForm(container);
  }

  // Pastikan batas 50 karakter selalu terpasang pada input.
  const input = getInputEl();
  if (input) {
    input.maxLength = MAX_LENGTH;
    input.setAttribute('aria-describedby', ERROR_ID);
  }

  return form;
}

/**
 * Mengembalikan nilai input Task_Form saat ini dalam keadaan ter-trim.
 * @returns {string}
 */
export function getTaskFormValue() {
  const input = getInputEl();
  return input ? input.value.trim() : '';
}

/**
 * Mengosongkan input Task_Form dan menyembunyikan pesan error.
 */
export function clearTaskForm() {
  const input = getInputEl();
  if (input) {
    input.value = '';
  }
  hideFormError();
}

/**
 * Menampilkan pesan error inline di bawah Task_Form.
 * @param {string} message - Pesan yang akan ditampilkan
 */
export function showFormError(message) {
  const error = getErrorEl();
  if (error) {
    error.textContent = message;
    error.hidden = false;
  }
}

/**
 * Menyembunyikan dan mengosongkan pesan error inline Task_Form.
 */
export function hideFormError() {
  const error = getErrorEl();
  if (error) {
    error.textContent = '';
    error.hidden = true;
  }
}

/**
 * Memberi fokus kembali ke input Task_Form (berguna setelah error validasi).
 */
export function focusTaskForm() {
  const input = getInputEl();
  if (input && typeof input.focus === 'function') {
    input.focus();
  }
}
