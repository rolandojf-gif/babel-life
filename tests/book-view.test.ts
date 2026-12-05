/**
 * @vitest-environment jsdom
 *
 * BookView tests verifying standard spread rendering and regression protection
 * against obsolete 08:14 special-case handling.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBookView } from '../src/views/BookView';
import { anotherLifeAfter, catalog, findBook } from '../src/library/catalog';
import { LOCALES } from '../src/content/locale';

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('BookView', () => {
  it('treats b0007 as a normal book without obsolete 0814 classes or elements', () => {
    const view = createBookView('b0007', null);
    expect(view.element.className).toBe('book book--spread');
    expect(view.element.classList.contains('book--0814')).toBe(false);
    expect(view.element.querySelector('.interval')).toBeNull();
  });

  it('renders all catalog books with standard spread classes', () => {
    for (const book of catalog.books) {
      const view = createBookView(book.id, null);
      expect(view.element.className).toBe('book book--spread');
      expect(view.element.classList.contains('book--0814')).toBe(false);
    }
  });

  it.each(LOCALES)('renders the authored ending without an empty screen/print block in %s', (locale) => {
    window.history.replaceState(null, '', locale === 'es' ? '/es/' : '/');
    expect(catalog.books.some((book) => book.aftertaste === '')).toBe(false);
    expect(catalog.books).toHaveLength(81);
    for (const book of catalog.books) {
      expect(book.aftertaste.trim()).not.toBe('');
      const view = createBookView(book.id, null);
      const recto = view.element.querySelector('.spread__recto')!;
      const passage = recto.querySelector('.passage')!;
      expect(Array.from(passage.children, (p) => p.textContent)).toEqual(book.passage);
      const closing = recto.querySelector('.aftertaste');
      expect(closing?.textContent).toBe(book.aftertaste);
      expect(recto.lastElementChild).toBe(closing);
      expect(recto.querySelectorAll('.aftertaste')).toHaveLength(1);
      expect(view.element.querySelector('.print-head')).not.toBeNull();
      expect(view.element.querySelectorAll('.nearby__item')).toHaveLength(
        book.neighbors.length + (book.crossings?.length ?? 0),
      );
    }
  });

  /**
   * The catalog ships every book with an aftertaste (Blueprint rule 12), so the
   * still-supported empty state is proved with a fixture instead of with a book
   * left deliberately silent in the real edition.
   */
  it.each(LOCALES)('renders no closing element when a book ends on its passage in %s', async (locale) => {
    vi.resetModules();
    window.history.replaceState(null, '', locale === 'es' ? '/es/' : '/');
    const { catalog: fresh } = await import('../src/library/catalog');
    const { createBookView: createFreshView } = await import('../src/views/BookView');
    const silent = fresh.books.find((book) => book.id === 'b0007')!;
    const authored = silent.aftertaste;
    silent.aftertaste = '';

    try {
      const view = createFreshView('b0007', null);
      const recto = view.element.querySelector('.spread__recto')!;
      expect(recto.querySelector('.aftertaste')).toBeNull();
      expect(recto.lastElementChild).toBe(recto.querySelector('.passage'));
      expect(recto.children).toHaveLength(3);
      expect(view.element.querySelector('.print-head')).not.toBeNull();
    } finally {
      silent.aftertaste = authored;
      vi.resetModules();
    }
  });

  it('orders the spread cleanly for reading and keyboard focus without desktop zig-zag or buried verso', () => {
    const view = createBookView('b0007', null);
    const children = Array.from(view.element.children);
    const backIndex = children.findIndex((child) => child.classList.contains('backlink'));
    const storyIndex = children.findIndex((child) => child.classList.contains('spread__recto'));
    const detailsIndex = children.findIndex((child) => child.classList.contains('spread__verso'));
    const shelfIndex = children.findIndex((child) => child.classList.contains('book__shelf'));
    const nearbyIndex = children.findIndex((child) => child.classList.contains('nearby'));
    const walkIndex = children.findIndex((child) => child.classList.contains('shelfwalk'));
    const actionsIndex = children.findIndex((child) => child.classList.contains('book__actions'));

    expect(backIndex).toBeGreaterThanOrEqual(0);
    expect(storyIndex).toBe(backIndex + 1);
    expect(detailsIndex).toBe(storyIndex + 1);
    expect(shelfIndex).toBeGreaterThan(detailsIndex);
    expect(nearbyIndex).toBe(shelfIndex + 1);
    expect(walkIndex).toBe(nearbyIndex + 1);
    expect(actionsIndex).toBe(walkIndex + 1);
    expect(view.element.querySelectorAll('.book__shelf .shelf__link').length).toBeGreaterThan(0);
  });

  it('structures the spread with verso carrying discovery marker, shelf locator, and consultation note', () => {
    const view = createBookView('b0007', null);
    const verso = view.element.querySelector('.spread__verso');
    expect(verso).not.toBeNull();
    expect(verso?.querySelector('.found')).not.toBeNull();
    expect(verso?.querySelector('.shelf-locator')).not.toBeNull();
    expect(verso?.querySelector('.consulted')).not.toBeNull();
    expect(verso?.querySelector('.book__visual .illustration')).not.toBeNull();

    const recto = view.element.querySelector('.spread__recto');
    expect(recto).not.toBeNull();
    const header = recto?.querySelector('.book__header');
    expect(header?.querySelector('h1')).not.toBeNull();
    const headerMotif = header?.querySelector('.book__header-motif');
    expect(headerMotif?.getAttribute('aria-hidden')).toBe('true');
    const inlineDrawing = headerMotif?.querySelector('.illustration');
    const plate = verso?.querySelector('.book__visual .illustration') ?? null;
    expect(inlineDrawing?.isEqualNode(plate)).toBe(true);
    expect(recto?.querySelector('.passage')).not.toBeNull();
    expect(recto?.querySelector('.aftertaste')).not.toBeNull();
    expect(recto?.querySelector('.consulted')).toBeNull();
    expect(recto?.querySelector('.book__visual')).toBeNull();
  });

  it('uses singular Spanish grammar between 01:00 and 01:59 while preserving the time element', () => {
    vi.useFakeTimers();
    window.history.replaceState(null, '', '/es/');

    vi.setSystemTime(new Date(2026, 3, 6, 1, 7)); // Monday 01:07
    const oneAm = createBookView('b0007', null);
    const oneLine = oneAm.element.querySelector('.consulted');
    expect(oneLine?.textContent).toBe('Consultado a la 01:07 de un lunes.');
    const oneTime = oneLine?.querySelector('time.consulted__time');
    expect(oneTime?.getAttribute('datetime')).toBe('01:07');
    expect(oneTime?.textContent).toBe('01:07');

    vi.setSystemTime(new Date(2026, 3, 6, 0, 30)); // Monday 00:30
    expect(createBookView('b0007', null).element.querySelector('.consulted')?.textContent).toBe(
      'Consultado a las 00:30 de un lunes.',
    );

    vi.setSystemTime(new Date(2026, 3, 6, 13, 45)); // Monday 13:45
    expect(createBookView('b0007', null).element.querySelector('.consulted')?.textContent).toBe(
      'Consultado a las 13:45 de un lunes.',
    );

    window.history.replaceState(null, '', '/');
    vi.setSystemTime(new Date(2026, 3, 6, 1, 7));
    expect(createBookView('b0007', null).element.querySelector('.consulted')?.textContent).toBe(
      'Consulted at 01:07 on a Monday.',
    );
  });
});

describe('BookView provenance remission slip (A2)', () => {
  it.each(LOCALES)('shows a sober provenance note for intra-family arrival in %s', (locale) => {
    window.history.replaceState(null, '', locale === 'es' ? '/es/' : '/');
    const origin = findBook('b0041')!;
    const edge = origin.neighbors[0]!;
    const view = createBookView(edge.targetBookId, null, origin.id);

    const verso = view.element.querySelector('.spread__verso')!;
    const consulted = verso.querySelector('.consulted')!;
    const slip = verso.querySelector('.book__remission');
    expect(slip).not.toBeNull();
    expect(slip?.classList.contains('book__remission--family')).toBe(true);
    expect(consulted.nextElementSibling).toBe(slip);
    expect(slip?.querySelector('.book__remission-back')).toBeNull();
    expect(slip?.querySelector('.book__remission-note')?.textContent).toBe(
      locale === 'es'
        ? `Desde «${origin.title}» — ${edge.difference}`
        : `From “${origin.title}” — ${edge.difference}`,
    );
  });

  it.each(LOCALES)('shows the crossing provenance and a discreet return link in %s', (locale) => {
    window.history.replaceState(null, '', locale === 'es' ? '/es/' : '/');
    const origin = findBook('b0043')!;
    const edge = origin.crossings![0]!;
    const view = createBookView(edge.targetBookId, null, origin.id);

    const slip = view.element.querySelector('.spread__verso .book__remission');
    expect(slip).not.toBeNull();
    expect(slip?.classList.contains('book__remission--crossing')).toBe(true);
    expect(slip?.querySelector('.book__remission-note')?.textContent).toBe(
      locale === 'es'
        ? `Desde otra familia, «${origin.title}» — ${edge.difference}`
        : `From another family, “${origin.title}” — ${edge.difference}`,
    );
    const back = slip?.querySelector<HTMLAnchorElement>('a.book__remission-back');
    expect(back).not.toBeNull();
    expect(back?.getAttribute('href')).toBe(`#book=${origin.id}`);
    expect(back?.textContent).toBe(
      locale === 'es' ? `←Volver a «${origin.title}»` : `←Return to “${origin.title}”`,
    );
  });

  it.each(LOCALES)('notes the shared physical shelf between b0007 and b0071 in %s', (locale) => {
    window.history.replaceState(null, '', locale === 'es' ? '/es/' : '/');
    const origin = findBook('b0007')!;
    const view = createBookView('b0071', null, 'b0007');

    const slip = view.element.querySelector('.spread__verso .book__remission');
    expect(slip).not.toBeNull();
    expect(slip?.classList.contains('book__remission--shelf')).toBe(true);
    expect(slip?.querySelector('.book__remission-note')?.textContent).toBe(
      locale === 'es'
        ? `Contiguo en este anaquel a «${origin.title}». Ninguna palabra los une.`
        : `Beside “${origin.title}” on this shelf. No word connects them.`,
    );

    const reverseOrigin = findBook('b0071')!;
    const reverse = createBookView('b0007', null, 'b0071');
    const reverseSlip = reverse.element.querySelector('.spread__verso .book__remission');
    expect(reverseSlip?.classList.contains('book__remission--shelf')).toBe(true);
    expect(reverseSlip?.querySelector('.book__remission-note')?.textContent).toBe(
      locale === 'es'
        ? `Contiguo en este anaquel a «${reverseOrigin.title}». Ninguna palabra los une.`
        : `Beside “${reverseOrigin.title}” on this shelf. No word connects them.`,
    );
  });

  it('omits the remission slip on direct entry, wall arrival, or “Show me another life”', () => {
    expect(createBookView('b0041', null, null).element.querySelector('.book__remission')).toBeNull();
    const nextLife = anotherLifeAfter('b0041');
    expect(createBookView(nextLife.id, null, 'b0041').element.querySelector('.book__remission')).toBeNull();
    expect(createBookView('b0041', null, 'b0041').element.querySelector('.book__remission')).toBeNull();
  });
});
