/**
 * @vitest-environment jsdom
 *
 * The shelf: thirty-two addresses, and what can be read among them. This is
 * where the shelfmark is meant to be felt — one shelf in the edition answers
 * "Two of them can be read." and the spines say which two.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { createShelfView } from '../src/views/ShelfView';
import { copy } from '../src/content/copy';
import { LOCALES } from '../src/content/locale';
import { coordinateFor, positionOf, shelfOf, SHELF_LENGTH } from '../src/library/coordinates';
import { findBook } from '../src/library/catalog';
import { pageAt, SYMBOLS_PER_LINE } from '../src/library/pages';

const MOVED = 'b0071';
const BESIDE = 'b0007';

afterEach(() => {
  document.body.replaceChildren();
  window.history.replaceState(null, '', '/');
});

function spines(shelf: ReturnType<typeof shelfOf>): string[] {
  const view = createShelfView(shelf);
  return [...view.element.querySelectorAll('.shelf__spine')].map(
    (node) => node.textContent ?? '',
  );
}

describe('a shelf with one volume on it', () => {
  const shelf = shelfOf(coordinateFor('b0003'));

  it('stands thirty-two volumes, one of them readable', () => {
    const titles = spines(shelf);
    expect(titles).toHaveLength(SHELF_LENGTH);
    expect(titles.filter((title) => title !== copy.notLegible)).toEqual([
      findBook('b0003')?.title,
    ]);
  });

  it('renders the full page as a compact shelf without losing its addresses or duplicating the wall link', () => {
    const view = createShelfView(shelf);
    expect(view.element.classList.contains('shelf--page')).toBe(true);
    expect(view.element.querySelectorAll('.shelf__item')).toHaveLength(SHELF_LENGTH);
    expect(view.element.querySelectorAll('.shelf__link')).toHaveLength(SHELF_LENGTH);
    const wallLinks = view.element.querySelectorAll('a[href="#"]');
    expect(wallLinks).toHaveLength(1);
    expect(wallLinks[0]?.classList.contains('backlink')).toBe(true);
    const key = view.element.querySelectorAll('.shelf__legible-link');
    expect(key).toHaveLength(1);
    expect(key[0]?.textContent).toContain(findBook('b0003')?.title);
  });

  it('says how many can be read', () => {
    const view = createShelfView(shelf);
    expect(view.element.textContent).toContain('One of them can be read.');
  });

  it('keeps middle-dot separators glued to the preceding coordinate field', () => {
    const view = createShelfView(shelf);
    const fields = [...view.element.querySelectorAll('.shelf__address .coordinate__field')];
    expect(fields).toHaveLength(3);
    expect(fields[0]?.textContent).toBe(`Hexagon\u00a0${shelf.hexagon}\u00a0·`);
    expect(fields[1]?.textContent).toBe(`Wall\u00a0${String(shelf.wall)}\u00a0·`);
    expect(fields[2]?.textContent).toBe(`Shelf\u00a0${String(shelf.shelf)}`);
  });
});

describe('the shelfmarked shelf', () => {
  const shelf = shelfOf(coordinateFor(BESIDE));

  it('stands the two volumes next to each other', () => {
    const titles = spines(shelf);
    const readable = titles
      .map((title, index) => ({ title, volume: index + 1 }))
      .filter((entry) => entry.title !== copy.notLegible);

    expect(readable.map((entry) => entry.title)).toEqual([
      findBook(BESIDE)?.title,
      findBook(MOVED)?.title,
    ]);
    expect(readable[1]?.volume).toBe((readable[0]?.volume ?? 0) + 1);
  });

  it('says that two of them can be read', () => {
    const view = createShelfView(shelf);
    expect(view.element.textContent).toContain('Two of them can be read.');
  });

  it('names both readable volumes in the compact shelf caption', () => {
    const view = createShelfView(shelf);
    const key = [...view.element.querySelectorAll('.shelf__legible-link')];
    expect(key).toHaveLength(2);
    expect(key.map((node) => node.textContent)).toEqual([
      expect.stringContaining(findBook(BESIDE)?.title ?? ''),
      expect.stringContaining(findBook(MOVED)?.title ?? ''),
    ]);
  });

  it('links both spines to their volumes and the rest to their addresses', () => {
    const view = createShelfView(shelf);
    const legible = view.element.querySelectorAll('.shelf__link--legible');
    expect(legible).toHaveLength(2);
    expect(view.element.querySelectorAll('.shelf__link')).toHaveLength(SHELF_LENGTH);
  });
});

describe('shelf specimen test line (B4)', () => {
  const singleShelf = shelfOf(coordinateFor('b0003'));
  const sharedShelf = shelfOf(coordinateFor(BESIDE));

  it('shows the canonical deterministic 80-symbol line on unreadable hover/focus, hidden from screen readers', () => {
    const view = createShelfView(singleShelf);
    document.body.append(view.element);

    const specimen = view.element.querySelector<HTMLElement>('.shelf__specimen')!;
    const symbols = specimen.querySelector<HTMLElement>('.shelf__specimen-symbols')!;
    const title = specimen.querySelector<HTMLElement>('.shelf__specimen-title')!;
    const links = [...view.element.querySelectorAll<HTMLAnchorElement>('a.shelf__link')];
    const firstIllegible = links[0]!; // volume 1 on b0003's shelf (b0003 is volume 15)
    const expectedLine = pageAt(positionOf({ ...singleShelf, volume: 1 })!, SYMBOLS_PER_LINE);

    expect(specimen.dataset.state).toBe('idle');
    expect(symbols.getAttribute('aria-hidden')).toBe('true');
    expect(symbols.textContent).toBe('');
    expect(title.textContent).toBe('');

    // Touch pointerover must be ignored so touch taps do not linger.
    firstIllegible.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }));
    expect(specimen.dataset.state).toBe('idle');
    expect(symbols.textContent).toBe('');

    // Fine pointer hover reveals the exact 80 canonical symbols.
    firstIllegible.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
    expect(specimen.dataset.state).toBe('illegible');
    expect(symbols.textContent).toBe(expectedLine);
    expect(symbols.textContent).toHaveLength(SYMBOLS_PER_LINE);
    expect(title.textContent).toBe('');

    // Leaving the shelf resets the specimen back to idle.
    firstIllegible.dispatchEvent(
      new PointerEvent('pointerout', { bubbles: true, relatedTarget: document.body }),
    );
    expect(specimen.dataset.state).toBe('idle');
    expect(symbols.textContent).toBe('');
    expect(title.textContent).toBe('');

    // Keyboard focus reveals the same deterministic 80-symbol line.
    firstIllegible.focus();
    expect(specimen.dataset.state).toBe('illegible');
    expect(symbols.textContent).toBe(expectedLine);
    expect(title.textContent).toBe('');

    // Leaving focus resets to idle.
    firstIllegible.blur();
    expect(specimen.dataset.state).toBe('idle');
    expect(symbols.textContent).toBe('');
  });

  it.each(LOCALES)(
    'cuts the noise dead and displays only the clean title on legible volumes, including the shared b0007/b0071 shelf (%s)',
    (locale) => {
      window.history.replaceState(null, '', locale === 'es' ? '/es/' : '/');
      const view = createShelfView(sharedShelf);
      document.body.append(view.element);

      const specimen = view.element.querySelector<HTMLElement>('.shelf__specimen')!;
      const symbols = specimen.querySelector<HTMLElement>('.shelf__specimen-symbols')!;
      const title = specimen.querySelector<HTMLElement>('.shelf__specimen-title')!;
      const links = [...view.element.querySelectorAll<HTMLAnchorElement>('a.shelf__link')];

      const besideVol = coordinateFor(BESIDE).volume;
      const movedVol = coordinateFor(MOVED).volume;
      const illegibleVol = besideVol === 1 ? 3 : 1;

      const illegibleLink = links[illegibleVol - 1]!;
      const besideLink = links[besideVol - 1]!;
      const movedLink = links[movedVol - 1]!;

      // First activate noise on an unreadable spine.
      illegibleLink.focus();
      expect(specimen.dataset.state).toBe('illegible');
      expect(symbols.textContent).toHaveLength(SYMBOLS_PER_LINE);
      expect(title.textContent).toBe('');

      // Moving focus to b0007 cuts noise completely and shows only its title.
      besideLink.focus();
      expect(specimen.dataset.state).toBe('legible');
      expect(symbols.textContent).toBe('');
      expect(title.textContent).toBe(findBook(BESIDE)?.title);

      // Moving focus to b0071 on the same shelf switches cleanly to its title.
      movedLink.focus();
      expect(specimen.dataset.state).toBe('legible');
      expect(symbols.textContent).toBe('');
      expect(title.textContent).toBe(findBook(MOVED)?.title);

      // Returning to the unreadable volume restores its deterministic 80-symbol line.
      illegibleLink.focus();
      expect(specimen.dataset.state).toBe('illegible');
      expect(title.textContent).toBe('');
      expect(symbols.textContent).toBe(
        pageAt(positionOf({ ...sharedShelf, volume: illegibleVol })!, SYMBOLS_PER_LINE),
      );
    },
  );
});
