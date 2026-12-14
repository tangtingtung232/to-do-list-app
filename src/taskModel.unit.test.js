// taskModel.unit.test.js — Unit tests for taskModel.js
// Covers concrete scenarios and boundary conditions (task 2.4).
// Requirements: 1.2, 1.5, 1.6, 1.7

import { describe, it, expect } from 'vitest';
import { createTask, validateTitle } from './taskModel.js';

describe('createTask — judul valid menghasilkan objek Task yang benar', () => {
  it('menghasilkan objek Task dengan bentuk yang benar (Requirement 1.2)', () => {
    const task = createTask('Beli susu');

    expect(task).toEqual({
      id: expect.any(String),
      title: 'Beli susu',
      completed: false,
      createdAt: expect.any(Number),
    });
  });

  it('menghasilkan id string non-kosong', () => {
    const task = createTask('Kerjakan laporan');
    expect(typeof task.id).toBe('string');
    expect(task.id.length).toBeGreaterThan(0);
  });

  it('memiliki createdAt bertipe number yang masuk akal (sekitar waktu sekarang)', () => {
    const before = Date.now();
    const task = createTask('Olahraga pagi');
    const after = Date.now();

    expect(typeof task.createdAt).toBe('number');
    expect(task.createdAt).toBeGreaterThanOrEqual(before);
    expect(task.createdAt).toBeLessThanOrEqual(after);
  });

  it('selalu memiliki status completed = false untuk task baru', () => {
    const task = createTask('Baca buku');
    expect(task.completed).toBe(false);
  });

  it('memangkas (trim) whitespace di awal/akhir judul', () => {
    const task = createTask('  Siram tanaman  ');
    expect(task.title).toBe('Siram tanaman');
  });

  it('menghasilkan id yang unik untuk pemanggilan berbeda', () => {
    const a = createTask('Task A');
    const b = createTask('Task B');
    expect(a.id).not.toBe(b.id);
  });
});

describe('validateTitle — batas 3/50 karakter (diukur setelah trim)', () => {
  it('menolak judul kosong (Requirement 1.5)', () => {
    const result = validateTitle('');
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('menolak judul hanya berisi whitespace (Requirement 1.5)', () => {
    const result = validateTitle('   \t\n  ');
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('menolak judul dengan panjang 2 karakter (di bawah minimum, Requirement 1.6)', () => {
    const result = validateTitle('ab');
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('menolak judul 2 karakter setelah trim (whitespace di sekeliling, Requirement 1.6)', () => {
    const result = validateTitle('   ab   ');
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('menerima judul dengan panjang tepat 3 karakter (batas bawah, Requirement 1.6)', () => {
    const result = validateTitle('abc');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('menerima judul dengan panjang tepat 50 karakter (batas atas, Requirement 1.7)', () => {
    const title = 'a'.repeat(50);
    const result = validateTitle(title);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('menolak judul dengan panjang 51 karakter (melebihi batas, Requirement 1.7)', () => {
    const title = 'a'.repeat(51);
    const result = validateTitle(title);
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('menerima judul valid non-kosong biasa', () => {
    const result = validateTitle('Judul tugas biasa');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
