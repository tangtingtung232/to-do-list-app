// taskModel.test.js — Property-based tests for taskModel.js

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { createTask, validateTitle } from './taskModel.js';

const MIN_TITLE_LENGTH = 3;
const MAX_TITLE_LENGTH = 50;

// Feature: todolist-app, Property 2: Judul non-valid ditolak oleh validateTitle
// Validates: Requirements 1.5, 1.6, 1.7, 5.5, 5.6, 5.7
describe('validateTitle — Property 2: Judul non-valid ditolak', () => {
  // Generator untuk string yang hanya berisi whitespace (minimal 1 karakter).
  // Mencakup spasi, tab, newline, carriage return, form feed, vertical tab.
  const whitespaceOnlyArbitrary = fc
    .array(fc.constantFrom(' ', '\t', '\n', '\r', '\f', '\v', '\u00a0'), {
      minLength: 1,
      maxLength: 50,
    })
    .map((chars) => chars.join(''));

  it('menolak semua string whitespace-only → valid: false', () => {
    fc.assert(
      fc.property(whitespaceOnlyArbitrary, (title) => {
        const result = validateTitle(title);
        expect(result.valid).toBe(false);
        expect(result.error).toBeTruthy();
      }),
      { numRuns: 100 }
    );
  });

  // Generator untuk judul yang terlalu pendek: panjang SETELAH trim 1–2 karakter
  // (di bawah minimum 3). Memakai karakter non-whitespace agar trim tidak
  // menghilangkannya, lalu memverifikasi panjang trimmed benar-benar 1–2.
  const tooShortArbitrary = fc
    .stringMatching(/^[a-zA-Z0-9]{1,2}$/)
    .filter((title) => {
      const len = title.trim().length;
      return len >= 1 && len < MIN_TITLE_LENGTH;
    });

  it('menolak semua judul dengan panjang trimmed 1–2 karakter → valid: false', () => {
    fc.assert(
      fc.property(tooShortArbitrary, (title) => {
        const result = validateTitle(title);
        expect(result.valid).toBe(false);
        expect(result.error).toBeTruthy();
      }),
      { numRuns: 100 }
    );
  });

  // Generator untuk judul yang terlalu panjang: panjang SETELAH trim > 50.
  const tooLongArbitrary = fc
    .string({ minLength: MAX_TITLE_LENGTH + 1 })
    .filter((title) => title.trim().length > MAX_TITLE_LENGTH);

  it('menolak semua judul dengan panjang trimmed > 50 → valid: false', () => {
    fc.assert(
      fc.property(tooLongArbitrary, (title) => {
        const result = validateTitle(title);
        expect(result.valid).toBe(false);
        expect(result.error).toBeTruthy();
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: todolist-app, Property 1: Penambahan task menghasilkan item yang lengkap dan benar
// Validates: Requirements 1.2
describe('createTask — Property 1: Task baru lengkap dan benar', () => {
  // Generator untuk judul valid: panjang SETELAH trim 3–50 karakter.
  // Menggunakan filter terhadap validateTitle agar hanya judul yang benar-benar
  // dinyatakan valid oleh aturan terbaru yang diuji.
  const validTitleArbitrary = fc
    .string({ minLength: MIN_TITLE_LENGTH, maxLength: MAX_TITLE_LENGTH })
    .filter((title) => validateTitle(title).valid === true);

  it('untuk semua judul valid → completed = false dan createdAt bertipe number', () => {
    fc.assert(
      fc.property(validTitleArbitrary, (title) => {
        const task = createTask(title);
        expect(task.completed).toBe(false);
        expect(typeof task.createdAt).toBe('number');
        // Konsisten dengan intent Property 1: item lengkap dan benar.
        expect(typeof task.id).toBe('string');
        expect(task.id.length).toBeGreaterThan(0);
        expect(task.title).toBe(title.trim());
      }),
      { numRuns: 100 }
    );
  });
});
