// taskList.unit.test.js — Unit tests for components/taskList.js (task 5.3)
// Requirements: 2.1, 2.2, 6.6
//
// taskItem.js is implemented in parallel (task 5.2); we mock renderTaskItem so
// these tests validate taskList's own behavior (filtering, ordering, empty
// states) independently of that implementation.

import { describe, it, expect, vi } from 'vitest';

// Mock the dependency BEFORE importing the module under test.
vi.mock('./taskItem.js', () => ({
  renderTaskItem: (task) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    li.textContent = task.title;
    return li;
  },
}));

import { renderTaskList } from './taskList.js';

function makeTask(overrides = {}) {
  return {
    id: overrides.id ?? 'id-' + Math.random().toString(36).slice(2),
    title: overrides.title ?? 'Tugas',
    completed: overrides.completed ?? false,
    createdAt: overrides.createdAt ?? Date.now(),
  };
}

/** Helper: ambil <li> dari fragment yang dikembalikan. */
function itemsOf(fragment) {
  return Array.from(fragment.childNodes);
}

describe('renderTaskList — menampilkan daftar task (Requirement 2.1)', () => {
  it('merender satu <li> per task pada filter "all"', () => {
    const tasks = [
      makeTask({ id: 'a', title: 'A' }),
      makeTask({ id: 'b', title: 'B' }),
      makeTask({ id: 'c', title: 'C' }),
    ];

    const fragment = renderTaskList(tasks, 'all');
    const items = itemsOf(fragment);

    expect(items).toHaveLength(3);
    expect(items.map((li) => li.dataset.id)).toEqual(['a', 'b', 'c']);
  });

  it('mempertahankan urutan task apa adanya (terbaru di index 0)', () => {
    const tasks = [
      makeTask({ id: 'newest', title: 'Terbaru' }),
      makeTask({ id: 'oldest', title: 'Terlama' }),
    ];

    const items = itemsOf(renderTaskList(tasks, 'all'));
    expect(items.map((li) => li.dataset.id)).toEqual(['newest', 'oldest']);
  });
});

describe('renderTaskList — penerapan filter', () => {
  const tasks = [
    makeTask({ id: 'done1', completed: true }),
    makeTask({ id: 'todo1', completed: false }),
    makeTask({ id: 'done2', completed: true }),
    makeTask({ id: 'todo2', completed: false }),
  ];

  it('filter "active" hanya menampilkan task belum selesai', () => {
    const items = itemsOf(renderTaskList(tasks, 'active'));
    expect(items.map((li) => li.dataset.id)).toEqual(['todo1', 'todo2']);
  });

  it('filter "completed" hanya menampilkan task selesai', () => {
    const items = itemsOf(renderTaskList(tasks, 'completed'));
    expect(items.map((li) => li.dataset.id)).toEqual(['done1', 'done2']);
  });

  it('filter "all" menampilkan semua task', () => {
    const items = itemsOf(renderTaskList(tasks, 'all'));
    expect(items).toHaveLength(4);
  });
});

describe('renderTaskList — empty state (Requirement 2.2, 6.6)', () => {
  it('menampilkan pesan "belum ada tugas" saat daftar kosong (filter all)', () => {
    const items = itemsOf(renderTaskList([], 'all'));
    expect(items).toHaveLength(1);
    expect(items[0].className).toContain('task-list-empty');
    expect(items[0].textContent).toBe('Belum ada tugas. Tambahkan tugas pertamamu!');
  });

  it('menyebutkan filter "Belum Selesai" saat tidak ada task aktif (Requirement 6.6)', () => {
    const allDone = [makeTask({ completed: true }), makeTask({ completed: true })];
    const items = itemsOf(renderTaskList(allDone, 'active'));
    expect(items).toHaveLength(1);
    expect(items[0].textContent).toBe('Tidak ada tugas yang belum selesai');
  });

  it('menyebutkan filter "Selesai" saat tidak ada task selesai (Requirement 6.6)', () => {
    const allTodo = [makeTask({ completed: false })];
    const items = itemsOf(renderTaskList(allTodo, 'completed'));
    expect(items).toHaveLength(1);
    expect(items[0].textContent).toBe('Tidak ada tugas yang selesai');
  });
});

describe('renderTaskList — input defensif', () => {
  it('default ke filter "all" dan daftar kosong jika argumen tidak diberikan', () => {
    const items = itemsOf(renderTaskList());
    expect(items).toHaveLength(1);
    expect(items[0].className).toContain('task-list-empty');
  });

  it('memperlakukan tasks non-array sebagai kosong', () => {
    const items = itemsOf(renderTaskList(null, 'all'));
    expect(items).toHaveLength(1);
    expect(items[0].className).toContain('task-list-empty');
  });
});
