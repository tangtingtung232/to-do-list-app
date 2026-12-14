// taskItem.unit.test.js — Unit tests for components/taskItem.js (task 5.7)
// Requirements: 2.3, 3.1
//
// renderTaskItem mengembalikan elemen <li>. Tes memverifikasi struktur mode
// normal vs edit, dan penanda visual (class "completed") untuk task selesai.

import { describe, it, expect } from 'vitest';
import { renderTaskItem } from './taskItem.js';

function makeTask(overrides = {}) {
  return {
    id: overrides.id ?? 'task-1',
    title: overrides.title ?? 'Beli susu',
    completed: overrides.completed ?? false,
    createdAt: overrides.createdAt ?? Date.now(),
  };
}

describe('renderTaskItem — mode normal', () => {
  it('merender <li> dengan data-id dan class task-item', () => {
    const li = renderTaskItem(makeTask({ id: 'abc' }));
    expect(li.tagName).toBe('LI');
    expect(li.dataset.id).toBe('abc');
    expect(li.classList.contains('task-item')).toBe(true);
  });

  it('merender checkbox toggle (data-action="toggle")', () => {
    const li = renderTaskItem(makeTask());
    const toggle = li.querySelector('[data-action="toggle"]');
    expect(toggle).not.toBeNull();
    expect(toggle.type).toBe('checkbox');
    expect(toggle.checked).toBe(false);
  });

  it('merender judul task pada span.task-item__title', () => {
    const li = renderTaskItem(makeTask({ title: 'Cuci piring' }));
    const title = li.querySelector('.task-item__title');
    expect(title).not.toBeNull();
    expect(title.textContent).toBe('Cuci piring');
  });

  it('merender tombol edit dan hapus (data-action edit/delete)', () => {
    const li = renderTaskItem(makeTask());
    expect(li.querySelector('[data-action="edit"]')).not.toBeNull();
    expect(li.querySelector('[data-action="delete"]')).not.toBeNull();
  });

  it('tidak merender input edit pada mode normal', () => {
    const li = renderTaskItem(makeTask());
    expect(li.querySelector('.task-item__edit-input')).toBeNull();
  });
});

describe('renderTaskItem — task selesai (strikethrough)', () => {
  it('menambahkan class "completed" pada <li> untuk task selesai', () => {
    const li = renderTaskItem(makeTask({ completed: true }));
    expect(li.classList.contains('completed')).toBe(true);
  });

  it('tidak menambahkan class "completed" untuk task belum selesai', () => {
    const li = renderTaskItem(makeTask({ completed: false }));
    expect(li.classList.contains('completed')).toBe(false);
  });

  it('checkbox toggle ter-centang untuk task selesai', () => {
    const li = renderTaskItem(makeTask({ completed: true }));
    const toggle = li.querySelector('[data-action="toggle"]');
    expect(toggle.checked).toBe(true);
  });
});

describe('renderTaskItem — mode edit', () => {
  it('merender input edit terisi judul dengan maxlength 50', () => {
    const li = renderTaskItem(makeTask({ title: 'Judul lama' }), { editing: true });
    const input = li.querySelector('.task-item__edit-input');
    expect(input).not.toBeNull();
    expect(input.value).toBe('Judul lama');
    expect(input.maxLength).toBe(50);
  });

  it('merender tombol simpan dan batal (data-action save/cancel)', () => {
    const li = renderTaskItem(makeTask(), { editing: true });
    expect(li.querySelector('[data-action="save"]')).not.toBeNull();
    expect(li.querySelector('[data-action="cancel"]')).not.toBeNull();
  });

  it('tidak merender kontrol mode normal saat editing', () => {
    const li = renderTaskItem(makeTask(), { editing: true });
    expect(li.querySelector('[data-action="edit"]')).toBeNull();
    expect(li.querySelector('[data-action="delete"]')).toBeNull();
  });

  it('menampilkan pesan error inline saat errorMessage diberikan', () => {
    const li = renderTaskItem(makeTask(), {
      editing: true,
      errorMessage: 'Judul tidak boleh kosong',
    });
    const error = li.querySelector('.task-item__error');
    expect(error).not.toBeNull();
    expect(error.textContent).toBe('Judul tidak boleh kosong');
  });

  it('menyembunyikan area error saat tidak ada errorMessage', () => {
    const li = renderTaskItem(makeTask(), { editing: true });
    const error = li.querySelector('.task-item__error');
    expect(error.hidden).toBe(true);
  });
});
