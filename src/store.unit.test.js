// store.unit.test.js — Unit tests konkret untuk store.js (task 3.6)
// Menguji skenario konkret: addTask di index 0, deleteTask tepat, updateTask parsial,
// loadFromStorage saat kosong, dan saveToStorage gagal.
// Requirements: 1.2, 4.3, 5.3, 7.1, 7.2, 7.3

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getTasks,
  addTask,
  deleteTask,
  updateTask,
  loadFromStorage,
  saveToStorage,
  isStorageAvailable,
} from './store.js';
import { createTask } from './taskModel.js';

const STORAGE_KEY = 'todolist-app-tasks';

// Reset state in-memory store + localStorage sebelum tiap test.
// store.js mendeteksi storageAvailable sekali saat import (true di jsdom),
// jadi cukup bersihkan localStorage lalu muat ulang agar state.tasks kosong.
beforeEach(() => {
  localStorage.clear();
  loadFromStorage(); // key kosong → state.tasks = []
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('addTask — menyisipkan task baru di index 0 (terbaru di atas)', () => {
  it('menempatkan task yang paling baru ditambahkan di index 0 (Requirement 1.2)', () => {
    const pertama = createTask('Task pertama');
    const kedua = createTask('Task kedua');

    addTask(pertama);
    addTask(kedua);

    const tasks = getTasks();
    expect(tasks).toHaveLength(2);
    expect(tasks[0].id).toBe(kedua.id);
    expect(tasks[0].title).toBe('Task kedua');
    expect(tasks[1].id).toBe(pertama.id);
  });

  it('menambah satu task menghasilkan daftar berisi task tersebut di index 0', () => {
    const task = createTask('Satu-satunya task');
    addTask(task);

    const tasks = getTasks();
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toEqual(task);
  });
});

describe('deleteTask — menghapus task yang tepat berdasarkan id', () => {
  it('menghapus hanya task yang ditargetkan dan membiarkan sisanya utuh (Requirement 4.3)', () => {
    const a = createTask('Task A');
    const b = createTask('Task B');
    const c = createTask('Task C');
    addTask(a);
    addTask(b);
    addTask(c);
    // Urutan saat ini: [c, b, a]

    deleteTask(b.id);

    const tasks = getTasks();
    expect(tasks).toHaveLength(2);
    const ids = tasks.map((t) => t.id);
    expect(ids).toContain(c.id);
    expect(ids).toContain(a.id);
    expect(ids).not.toContain(b.id);
  });

  it('tidak mengubah daftar jika id tidak ditemukan', () => {
    const a = createTask('Task A');
    addTask(a);

    deleteTask('id-tidak-ada');

    const tasks = getTasks();
    expect(tasks).toHaveLength(1);
    expect(tasks[0].id).toBe(a.id);
  });
});

describe('updateTask — hanya mengubah properti yang diberikan', () => {
  it('mengubah title tanpa menyentuh id/completed/createdAt (Requirement 5.3)', () => {
    const task = createTask('Judul lama');
    addTask(task);

    updateTask(task.id, { title: 'baru' });

    const updated = getTasks().find((t) => t.id === task.id);
    expect(updated.title).toBe('baru');
    expect(updated.id).toBe(task.id);
    expect(updated.completed).toBe(task.completed);
    expect(updated.createdAt).toBe(task.createdAt);
  });

  it('men-toggle completed saja tanpa mengubah properti lain', () => {
    const task = createTask('Task untuk diselesaikan');
    addTask(task);

    updateTask(task.id, { completed: true });

    const updated = getTasks().find((t) => t.id === task.id);
    expect(updated.completed).toBe(true);
    expect(updated.id).toBe(task.id);
    expect(updated.title).toBe(task.title);
    expect(updated.createdAt).toBe(task.createdAt);
  });

  it('tidak mengubah task lain yang tidak ditargetkan', () => {
    const a = createTask('Task A');
    const b = createTask('Task B');
    addTask(a);
    addTask(b);

    updateTask(a.id, { completed: true });

    const taskB = getTasks().find((t) => t.id === b.id);
    expect(taskB).toEqual(b);
  });
});

describe('loadFromStorage — localStorage kosong', () => {
  it('menghasilkan state tasks kosong dan mengembalikan { ok: true } (Requirement 7.2)', () => {
    localStorage.clear();

    const result = loadFromStorage();

    expect(result).toEqual({ ok: true });
    expect(getTasks()).toEqual([]);
  });

  it('memuat kembali task yang sebelumnya disimpan (round-trip, Requirement 7.1, 7.2)', () => {
    const task = createTask('Task tersimpan');
    addTask(task); // addTask memanggil saveToStorage secara internal

    // Pastikan benar-benar tertulis ke localStorage
    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();

    const result = loadFromStorage();
    expect(result).toEqual({ ok: true });
    expect(getTasks()).toEqual([task]);
  });
});

describe('saveToStorage — gagal menulis', () => {
  it('mengembalikan { ok: false } saat setItem melempar exception (Requirement 7.3)', () => {
    // Prasyarat: storage tersedia (jsdom) agar saveToStorage mencoba menulis.
    expect(isStorageAvailable()).toBe(true);

    const spy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('quota');
      });

    const result = saveToStorage();

    expect(result).toEqual({ ok: false });
    expect(spy).toHaveBeenCalled();

    spy.mockRestore();
  });

  it('mengembalikan { ok: true } saat penulisan berhasil', () => {
    const result = saveToStorage();
    expect(result).toEqual({ ok: true });
  });
});
