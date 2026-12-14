// summary.property.test.js — Property-based tests for summary.js

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { computeSummary, renderSummary } from './summary.js';

// Generator untuk satu Task arbitrer sesuai bentuk { id, title, completed, createdAt }.
const taskArbitrary = fc.record({
  id: fc.string(),
  title: fc.string(),
  completed: fc.boolean(),
  createdAt: fc.nat(),
});

// Generator untuk Task_List arbitrer (termasuk array kosong, yang dihasilkan
// secara alami oleh fc.array).
const taskListArbitrary = fc.array(taskArbitrary, { maxLength: 100 });

// Feature: todolist-app, Property 6: Ringkasan selalu konsisten dengan state daftar
// Validates: Requirements 8.1, 8.2, 8.4
describe('computeSummary — Property 6: Ringkasan konsisten dengan state daftar', () => {
  it('untuk semua Task_List → totalCount === tasks.length dan incompleteCount === jumlah task belum selesai', () => {
    fc.assert(
      fc.property(taskListArbitrary, (tasks) => {
        const { totalCount, incompleteCount } = computeSummary(tasks);
        expect(totalCount).toBe(tasks.length);
        expect(incompleteCount).toBe(tasks.filter((t) => !t.completed).length);
      }),
      { numRuns: 100 }
    );
  });

  it('daftar kosong menghasilkan { totalCount: 0, incompleteCount: 0 }', () => {
    expect(computeSummary([])).toEqual({ totalCount: 0, incompleteCount: 0 });
  });

  it('render DOM menampilkan angka yang konsisten dengan computeSummary', () => {
    fc.assert(
      fc.property(taskListArbitrary, (tasks) => {
        const { totalCount, incompleteCount } = computeSummary(tasks);
        const container = document.createElement('div');
        renderSummary(container, tasks);

        const totalEl = container.querySelector('.summary-total');
        const incompleteEl = container.querySelector('.summary-incomplete');
        expect(totalEl).not.toBeNull();
        expect(incompleteEl).not.toBeNull();
        expect(totalEl.textContent).toBe(`Total: ${totalCount} tugas`);
        expect(incompleteEl.textContent).toBe(`Belum selesai: ${incompleteCount}`);
      }),
      { numRuns: 100 }
    );
  });
});
