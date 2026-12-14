// taskModel.js — Task factory (createTask) and title validation (validateTitle)

const MIN_TITLE_LENGTH = 3;
const MAX_TITLE_LENGTH = 50;

/**
 * Memvalidasi judul task. Panjang diukur SETELAH trim sesuai spesifikasi
 * (Glossary "Judul_Valid": 3–50 karakter setelah trim).
 * @param {string} title
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateTitle(title) {
  if (typeof title !== 'string') {
    return { valid: false, error: 'Judul task tidak boleh kosong.' };
  }
  const trimmedLength = title.trim().length;
  if (trimmedLength === 0) {
    return { valid: false, error: 'Judul task tidak boleh kosong.' };
  }
  if (trimmedLength < MIN_TITLE_LENGTH) {
    return { valid: false, error: `Judul task harus terdiri dari minimal ${MIN_TITLE_LENGTH} karakter.` };
  }
  if (trimmedLength > MAX_TITLE_LENGTH) {
    return { valid: false, error: `Judul task tidak boleh melebihi ${MAX_TITLE_LENGTH} karakter.` };
  }
  return { valid: true };
}

/**
 * Membuat objek Task baru.
 * @param {string} title - Judul task (sudah divalidasi)
 * @returns {Task}
 */
export function createTask(title) {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return {
    id,
    title: title.trim(),
    completed: false,
    createdAt: Date.now(),
  };
}
