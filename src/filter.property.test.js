// filter.property.test.js — Property-based test untuk filter task (task 3.5)
//
// Filter logic berada di components/taskList.js (applyFilter tidak diekspor).
// Kita menguji perilaku filter melalui public API renderTaskList(tasks, filter)
// dengan memeriksa <li> yang dirender: setiap <li data-id> adalah satu task yang
// lolos filter; <li class="task-list-empty"> (empty-state, tanpa data-id)
// dikecualikan dari pencocokan.

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { renderTaskList } from './components/taskList.js';

/**
 * Ambil daftar id task yang benar-benar dirender sebagai Task_Item,
 * mengecualikan elemen empty-state (yang tidak memiliki data-id).
 * @param {DocumentFragment} fragment
 * @returns {string[]}
 */
function renderedTaskIds(fragment) {
  return Array.from(fragment.childNodes)
    .filter(
      (node) =>
        node.nodeType === 1 &&
        !node.classList.contains('task-list-empty') &&
        node.dataset &&
        node.dataset.id !== undefined
    )
    .map((node) => node.dataset.id);
}

// Generator Task dengan id unik (pakai counter) agar dapat dicocokkan satu-satu.
const taskArbitrary = fc.record({
  title: fc.string(),
  completed: fc.boolean(),
  createdAt: fc.nat(),
});

const tasksArbitrary = fc
  .array(taskArbitrary, { maxLength: 30 })
  .map((partials) =>
    partials.map((task, index) => ({ ...task, id: `task-${index}` }))
  );

const filterArbitrary = fc.constantFrom('all', 'active', 'completed');

// Feature: todolist-app, Property 5: Filter hanya menampilkan task yang sesuai kriteria
// Validates: Requirements 6.3, 6.4, 6.5
describe('renderTaskList — Property 5: Filter hanya menampilkan task sesuai kriteria', () => {
  it('filter "active"/"completed"/"all" merender tepat task yang sesuai kriteria', () => {
    fc.assert(
      fc.property(tasksArbitrary, filterArbitrary, (tasks, filter) => {
        const fragment = renderTaskList(tasks, filter);
        const actualIds = renderedTaskIds(fragment);

        // Hitung himpunan id yang diharapkan sesuai kriteria filter (oracle).
        let expected;
        if (filter === 'active') {
          expected = tasks.filter((t) => t.completed === false);
        } else if (filter === 'completed') {
          expected = tasks.filter((t) => t.completed === true);
        } else {
          expected = tasks;
        }
        const expectedIds = expected.map((t) => t.id);

        // Id yang dirender harus sama persis (urutan dipertahankan) dengan oracle.
        expect(actualIds).toEqual(expectedIds);

        // Setiap task yang dirender harus memenuhi kriteria filter.
        const byId = new Map(tasks.map((t) => [t.id, t]));
        for (const id of actualIds) {
          const task = byId.get(id);
          if (filter === 'active') {
            expect(task.completed).toBe(false);
          } else if (filter === 'completed') {
            expect(task.completed).toBe(true);
          }
        }

        // Untuk 'all', jumlah task yang dirender sama dengan total task.
        if (filter === 'all') {
          expect(actualIds).toHaveLength(tasks.length);
        }
      }),
      { numRuns: 100 }
    );
  });
});
