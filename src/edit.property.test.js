// edit.property.test.js — Property-based test for edit task (Property 7)

import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { getTasks, addTask, deleteTask, updateTask } from './store.js';
import { validateTitle } from './taskModel.js';

const MAX_TITLE_LENGTH = 200;

// Membersihkan state store (in-memory + localStorage) antar iterasi.
function resetStore() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage !== null) {
      localStorage.clear();
    }
  } catch (_err) {
    // Abaikan — jika localStorage tidak tersedia, cukup bersihkan in-memory.
  }
  // Hapus semua task yang tersisa dari state in-memory module-level.
  for (const task of getTasks()) {
    deleteTask(task.id);
  }
}

// Feature: todolist-app, Property 7: Edit task hanya mengubah judul, tidak properti lain
// Validates: Requirements 5.3
describe('updateTask — Property 7: Edit hanya mengubah judul', () => {
  beforeEach(() => {
    resetStore();
  });

  // Generator Task awal dengan properti arbitrary.
  const initialTaskArbitrary = fc.record({
    id: fc.uuid(),
    title: fc.string(),
    completed: fc.boolean(),
    createdAt: fc.nat(),
  });

  // Generator judul baru yang valid: non-kosong setelah trim, panjang <= 200.
  const validNewTitleArbitrary = fc
    .string({ minLength: 1, maxLength: MAX_TITLE_LENGTH })
    .filter((title) => validateTitle(title).valid === true);

  it('untuk semua task dan judul baru valid → hanya title berubah; id, completed, createdAt identik', () => {
    fc.assert(
      fc.property(initialTaskArbitrary, validNewTitleArbitrary, (initial, newTitle) => {
        // Mulai dari state bersih setiap run.
        resetStore();

        addTask(initial);
        updateTask(initial.id, { title: newTitle });

        const updated = getTasks().find((task) => task.id === initial.id);

        // Task harus tetap ada.
        expect(updated).toBeDefined();

        // Hanya title yang berubah menjadi judul baru.
        expect(updated.title).toBe(newTitle);

        // Properti lain identik dengan task awal.
        expect(updated.id).toBe(initial.id);
        expect(updated.completed).toBe(initial.completed);
        expect(updated.createdAt).toBe(initial.createdAt);
      }),
      { numRuns: 100 }
    );
  });
});
