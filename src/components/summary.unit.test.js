// summary.unit.test.js — Unit tests for components/summary.js (task 5.7)
// Requirements: 8.4
//
// Contoh konkret yang melengkapi property test (summary.property.test.js):
// angka yang tepat untuk daftar dengan isi dan daftar kosong, serta teks render.

import { describe, it, expect, beforeEach } from 'vitest';
import { computeSummary, renderSummary } from './summary.js';

function makeTask(completed) {
  return {
    id: 'id-' + Math.random().toString(36).slice(2),
    title: 'Tugas',
    completed,
    createdAt: Date.now(),
  };
}

describe('computeSummary — angka yang benar', () => {
  it('menghitung total dan belum selesai untuk daftar campuran', () => {
    const tasks = [
      makeTask(false),
      makeTask(true),
      makeTask(false),
      makeTask(true),
      makeTask(false),
    ];
    expect(computeSummary(tasks)).toEqual({ totalCount: 5, incompleteCount: 3 });
  });

  it('mengembalikan 0/0 untuk daftar kosong', () => {
    expect(computeSummary([])).toEqual({ totalCount: 0, incompleteCount: 0 });
  });

  it('incompleteCount = 0 saat semua task selesai', () => {
    const tasks = [makeTask(true), makeTask(true)];
    expect(computeSummary(tasks)).toEqual({ totalCount: 2, incompleteCount: 0 });
  });

  it('memperlakukan input non-array sebagai kosong', () => {
    expect(computeSummary(null)).toEqual({ totalCount: 0, incompleteCount: 0 });
    expect(computeSummary(undefined)).toEqual({ totalCount: 0, incompleteCount: 0 });
  });
});

describe('renderSummary — output teks', () => {
  let container;

  beforeEach(() => {
    document.body.innerHTML = '';
    container = document.createElement('div');
    container.id = 'task-summary';
    document.body.appendChild(container);
  });

  it('merender teks total dan belum selesai untuk daftar campuran', () => {
    const tasks = [makeTask(false), makeTask(true), makeTask(false)];
    renderSummary(container, tasks);

    expect(container.querySelector('.summary-total').textContent).toBe(
      'Total: 3 tugas'
    );
    expect(container.querySelector('.summary-incomplete').textContent).toBe(
      'Belum selesai: 2'
    );
  });

  it('merender angka 0 untuk daftar kosong', () => {
    renderSummary(container, []);
    expect(container.querySelector('.summary-total').textContent).toBe(
      'Total: 0 tugas'
    );
    expect(container.querySelector('.summary-incomplete').textContent).toBe(
      'Belum selesai: 0'
    );
  });

  it('mengganti isi lama saat dipanggil ulang (tidak menumpuk)', () => {
    renderSummary(container, [makeTask(false)]);
    renderSummary(container, [makeTask(false), makeTask(true)]);

    expect(container.querySelectorAll('.summary-text')).toHaveLength(1);
    expect(container.querySelector('.summary-total').textContent).toBe(
      'Total: 2 tugas'
    );
  });

  it('tidak melempar error saat container null', () => {
    expect(() => renderSummary(null, [])).not.toThrow();
  });
});
