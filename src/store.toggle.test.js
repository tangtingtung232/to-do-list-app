// store.toggle.test.js — Property-based test for toggle status round-trip (store.js)

import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { getTasks, addTask, updateTask, deleteTask } from './store.js';

const MAX_TITLE_LENGTH = 200;

// Reset state di setiap iterasi: bersihkan localStorage dan hapus semua task
// in-memory agar setiap run fast-check dimulai dari kondisi bersih.
function clearAllTasks() {
  try {
    localStorage.clear();
  } catch (_err) {
    // Abaikan jika localStorage tidak tersedia.
  }
  for (const task of getTasks()) {
    deleteTask(task.id);
  }
}

// Feature: todolist-app, Property 4: Toggle status adalah operasi round-trip
// Validates: Requirements 3.1, 3.3
describe('updateTask — Property 4: Toggle status adalah operasi round-trip', () => {
  beforeEach(() => {
    clearAllTasks();
  });

  // Generator untuk Task yang valid dengan nilai `completed` acak.
  const taskArbitrary = fc.record({
    id: fc.uuid(),
    title: fc.string({ minLength: 1, maxLength: MAX_TITLE_LENGTH }),
    completed: fc.boolean(),
    createdAt: fc.integer({ min: 0, max: Number.MAX_SAFE_INTEGER }),
  });

  it('toggle sekali membalik completed; toggle dua kali kembali ke nilai semula', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        // Mulai dari kondisi bersih untuk tiap input.
        clearAllTasks();

        const initialCompleted = task.completed;
        addTask(task);

        // Toggle pertama: completed harus menjadi kebalikan nilai awal.
        const before1 = getTasks().find((t) => t.id === task.id);
        updateTask(task.id, { completed: !before1.completed });
        const after1 = getTasks().find((t) => t.id === task.id);

        expect(after1.completed).toBe(!initialCompleted);
        // Properti lain tidak boleh berubah saat toggle.
        expect(after1.id).toBe(task.id);
        expect(after1.title).toBe(task.title);
        expect(after1.createdAt).toBe(task.createdAt);

        // Toggle kedua: completed harus kembali ke nilai semula (round-trip).
        const before2 = getTasks().find((t) => t.id === task.id);
        updateTask(task.id, { completed: !before2.completed });
        const after2 = getTasks().find((t) => t.id === task.id);

        expect(after2.completed).toBe(initialCompleted);
        expect(after2.id).toBe(task.id);
        expect(after2.title).toBe(task.title);
        expect(after2.createdAt).toBe(task.createdAt);
      }),
      { numRuns: 100 }
    );
  });
});
