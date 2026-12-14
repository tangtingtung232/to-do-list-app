// filterBar.unit.test.js — Unit tests for components/filterBar.js (task 5.7)
// Requirements: 6.2
//
// renderFilterBar menandai tombol aktif dengan class "active" dan
// aria-selected="true". Diuji baik saat membangun markup di container kosong
// maupun saat memakai ulang markup statis (seperti index.html).

import { describe, it, expect, beforeEach } from 'vitest';
import { renderFilterBar } from './filterBar.js';

let container;

beforeEach(() => {
  document.body.innerHTML = '';
  container = document.createElement('div');
  container.id = 'filter-bar';
  document.body.appendChild(container);
});

function setupStaticButtons() {
  container.innerHTML = `
    <button type="button" class="filter-btn" data-filter="all" role="tab" aria-selected="false">Semua</button>
    <button type="button" class="filter-btn" data-filter="active" role="tab" aria-selected="false">Belum Selesai</button>
    <button type="button" class="filter-btn" data-filter="completed" role="tab" aria-selected="false">Selesai</button>
  `;
}

function getButton(filter) {
  return container.querySelector(`.filter-btn[data-filter="${filter}"]`);
}

describe('renderFilterBar — membangun markup pada container kosong', () => {
  it('membuat tiga tombol filter', () => {
    renderFilterBar(container, 'all');
    const buttons = container.querySelectorAll('.filter-btn');
    expect(buttons).toHaveLength(3);
    expect(Array.from(buttons).map((b) => b.dataset.filter)).toEqual([
      'all',
      'active',
      'completed',
    ]);
  });
});

describe('renderFilterBar — menandai tombol aktif', () => {
  for (const active of ['all', 'active', 'completed']) {
    it(`menandai hanya tombol "${active}" sebagai aktif`, () => {
      setupStaticButtons();
      renderFilterBar(container, active);

      for (const filter of ['all', 'active', 'completed']) {
        const btn = getButton(filter);
        const shouldBeActive = filter === active;
        expect(btn.classList.contains('active')).toBe(shouldBeActive);
        expect(btn.getAttribute('aria-selected')).toBe(
          shouldBeActive ? 'true' : 'false'
        );
      }
    });
  }

  it('memindahkan penanda aktif saat dipanggil ulang dengan filter berbeda', () => {
    setupStaticButtons();

    renderFilterBar(container, 'all');
    expect(getButton('all').classList.contains('active')).toBe(true);

    renderFilterBar(container, 'completed');
    expect(getButton('all').classList.contains('active')).toBe(false);
    expect(getButton('completed').classList.contains('active')).toBe(true);
    expect(getButton('completed').getAttribute('aria-selected')).toBe('true');
  });
});

describe('renderFilterBar — input defensif', () => {
  it('tidak melempar error saat container null', () => {
    expect(() => renderFilterBar(null, 'all')).not.toThrow();
  });
});
