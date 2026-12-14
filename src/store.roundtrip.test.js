// store.roundtrip.test.js — Property-based test untuk round-trip localStorage store.js

import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { loadFromStorage, saveToStorage, getTasks } from './store.js';

const STORAGE_KEY = 'todolist-app-tasks';

// Generator judul valid: 1–200 karakter, tidak boleh whitespace-only.
const validTitleArbitrary = fc
  .string({ minLength: 1, maxLength: 200 })
  .filter((s) => s.trim().length > 0);

// Generator untuk satu Task valid sesuai bentuk { id, title, completed, createdAt }.
const taskArbitrary = fc.record({
  id: fc.uuid(),
  title: validTitleArbitrary,
  completed: fc.boolean(),
  createdAt: fc.nat(),
});

// Generator untuk Task_List (array Task) dengan panjang bervariasi, termasuk kosong.
const taskListArbitrary = fc.array(taskArbitrary, { maxLength: 30 });

// Feature: todolist-app, Property 3: Serialisasi localStorage round-trip
// Validates: Requirements 7.1, 7.2
describe('store.js — Property 3: Serialisasi localStorage round-trip', () => {
  beforeEach(() => {
    // Isolasi tiap iterasi: bersihkan localStorage sebelum tiap test.
    localStorage.clear();
  });

  it('untuk semua Task_List valid, save lalu load menghasilkan array yang identik', () => {
    fc.assert(
      fc.property(taskListArbitrary, (tasks) => {
        // Bersihkan localStorage tiap iterasi agar state tidak bocor antar-run.
        localStorage.clear();

        // Seed localStorage dengan Task_List awal, lalu muat ke state in-memory.
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        const loadResult = loadFromStorage();
        expect(loadResult.ok).toBe(true);

        // Tulis ulang state ke localStorage (round-trip serialize → deserialize).
        const saveResult = saveToStorage();
        expect(saveResult.ok).toBe(true);

        // Baca kembali dari localStorage dan bandingkan dengan Task_List asli.
        const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY));

        // Array harus identik: panjang, isi properti, dan urutan.
        expect(persisted).toEqual(tasks);

        // getTasks() juga harus merefleksikan Task_List yang sama (termasuk urutan).
        expect(getTasks()).toEqual(tasks);

        // Verifikasi eksplisit tiap field dan urutan elemen.
        expect(persisted.length).toBe(tasks.length);
        persisted.forEach((task, i) => {
          expect(task.id).toBe(tasks[i].id);
          expect(task.title).toBe(tasks[i].title);
          expect(task.completed).toBe(tasks[i].completed);
          expect(task.createdAt).toBe(tasks[i].createdAt);
        });
      }),
      { numRuns: 100 }
    );
  });
});
