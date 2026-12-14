// taskForm.unit.test.js — Unit tests for components/taskForm.js (task 5.7)
// Requirements: 1.1
//
// taskForm.js bekerja terhadap DOM global (document.getElementById), jadi
// setiap test menyiapkan DOM terlebih dahulu. Dua jalur diuji:
//   1. renderTaskForm membangun markup pada container kosong.
//   2. renderTaskForm memakai ulang markup statis yang sudah ada (seperti index.html).

import { describe, it, expect, beforeEach } from 'vitest';
import {
  renderTaskForm,
  getTaskFormValue,
  clearTaskForm,
  showFormError,
  hideFormError,
} from './taskForm.js';

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('renderTaskForm — membangun markup pada container kosong', () => {
  it('membuat form, input, dan tombol tambah dengan ID yang benar', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const form = renderTaskForm(container);

    expect(form).not.toBeNull();
    expect(form.id).toBe('task-form');
    expect(document.getElementById('task-input')).not.toBeNull();
    expect(document.getElementById('add-task-btn')).not.toBeNull();
    expect(document.getElementById('task-input-error')).not.toBeNull();
    expect(container.contains(form)).toBe(true);
  });

  it('menetapkan maxlength=50 pada input', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    renderTaskForm(container);

    const input = document.getElementById('task-input');
    expect(input.maxLength).toBe(50);
  });

  it('menyembunyikan pesan error secara default', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    renderTaskForm(container);

    const error = document.getElementById('task-input-error');
    expect(error.hidden).toBe(true);
    expect(error.textContent).toBe('');
  });
});

describe('renderTaskForm — memakai ulang markup statis (seperti index.html)', () => {
  function setupStaticForm() {
    const container = document.createElement('div');
    container.innerHTML = `
      <form id="task-form" novalidate>
        <div class="form-group">
          <input type="text" id="task-input" name="task-input" maxlength="50" />
          <button type="submit" id="add-task-btn">Tambah</button>
        </div>
        <p id="task-input-error" class="error-message" hidden></p>
      </form>
    `;
    document.body.appendChild(container);
    return container;
  }

  it('memakai elemen form yang sudah ada tanpa menduplikasi', () => {
    const container = setupStaticForm();
    const form = renderTaskForm(container);

    expect(form.id).toBe('task-form');
    expect(document.querySelectorAll('#task-form')).toHaveLength(1);
    expect(document.getElementById('task-input').maxLength).toBe(50);
  });
});

describe('getTaskFormValue', () => {
  it('mengembalikan nilai input yang sudah di-trim', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    renderTaskForm(container);

    document.getElementById('task-input').value = '   Beli susu   ';
    expect(getTaskFormValue()).toBe('Beli susu');
  });

  it('mengembalikan string kosong saat input kosong', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    renderTaskForm(container);

    expect(getTaskFormValue()).toBe('');
  });
});

describe('clearTaskForm', () => {
  it('mengosongkan input dan menyembunyikan error', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    renderTaskForm(container);

    const input = document.getElementById('task-input');
    input.value = 'Sesuatu';
    showFormError('Ada error');

    clearTaskForm();

    expect(input.value).toBe('');
    const error = document.getElementById('task-input-error');
    expect(error.hidden).toBe(true);
    expect(error.textContent).toBe('');
  });
});

describe('showFormError / hideFormError', () => {
  it('showFormError menampilkan pesan dan menghilangkan hidden', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    renderTaskForm(container);

    showFormError('Judul tidak boleh kosong');

    const error = document.getElementById('task-input-error');
    expect(error.textContent).toBe('Judul tidak boleh kosong');
    expect(error.hidden).toBe(false);
  });

  it('hideFormError menyembunyikan kembali pesan error', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    renderTaskForm(container);

    showFormError('Error');
    hideFormError();

    const error = document.getElementById('task-input-error');
    expect(error.hidden).toBe(true);
    expect(error.textContent).toBe('');
  });
});
