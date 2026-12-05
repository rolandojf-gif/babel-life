import { copy, formatShelfHolds } from '../content/copy';
import { findBook } from '../library/catalog';
import {
  accessionAt,
  positionOf,
  shelfFields,
  shelfVolumes,
  type Coordinate,
  type ShelfCoordinate,
} from '../library/coordinates';
import { hashForAddress, hashForBook } from '../library/routing';
import type { Book } from '../library/model';
import { element, link } from './view';

export type ShelfListingMode = 'page' | 'embedded';

function bookAtAddress(address: Coordinate): Book | undefined {
  const position = positionOf(address);
  if (position === undefined) return undefined;
  const accession = accessionAt(position);
  if (accession === undefined) return undefined;
  return findBook(accession);
}

function createShelfGlyph(book: Book | undefined, current = false): HTMLSpanElement {
  const stateClass = current
    ? 'shelf__glyph--current'
    : book
      ? 'shelf__glyph--legible'
      : 'shelf__glyph--illegible';
  const glyph = element('span', `shelf__glyph ${stateClass}`);
  glyph.setAttribute('aria-hidden', 'true');
  return glyph;
}

/** How many volumes on this shelf this edition can print. */
export function legibleCountOnShelf(shelf: ShelfCoordinate): number {
  let legible = 0;
  for (const address of shelfVolumes(shelf)) {
    if (bookAtAddress(address)) legible += 1;
  }
  return legible;
}

export function createShelfAddressHeading(
  shelf: ShelfCoordinate,
  tag: 'h1' | 'h2',
  tabIndex?: number,
): HTMLHeadingElement {
  const heading = element(tag, 'shelf__address');
  if (tabIndex !== undefined) heading.tabIndex = tabIndex;
  const fields = shelfFields(shelf);
  for (const [index, field] of fields.entries()) {
    const item = element('span', 'coordinate__field', `${field.name}\u00a0${field.value}`);
    if (index < fields.length - 1) {
      item.append(element('span', 'coordinate__separator', '\u00a0·'));
      heading.append(item, document.createTextNode(' '));
    } else {
      heading.append(item);
    }
  }
  return heading;
}

/** Eyebrow, shelf address, and legibility count — shared by the shelf page and embedded shelf. */
export function appendShelfIntro(parent: HTMLElement, shelf: ShelfCoordinate, headingTag: 'h1' | 'h2', tabIndex?: number): void {
  parent.append(element('p', 'eyebrow', copy.shelfEyebrow));
  parent.append(createShelfAddressHeading(shelf, headingTag, tabIndex));
  const legible = legibleCountOnShelf(shelf);
  parent.append(
    element('p', 'shelf__count', formatShelfHolds(legible)),
  );
}

/** Thirty-two shelf positions; page mode links every row to its address. */
export function createShelfList(shelf: ShelfCoordinate, mode: ShelfListingMode, currentBookId?: string): HTMLOListElement {
  const list = element('ol', 'shelf__list');
  list.setAttribute('aria-label', copy.shelfVolumesLabel);

  for (const address of shelfVolumes(shelf)) {
    const book = bookAtAddress(address);
    const item = element('li', 'shelf__item');
    const numberText = String(address.volume).padStart(2, '0');
    const spineText = book ? book.title : copy.notLegible;

    if (mode === 'page') {
      const anchor = link(hashForAddress(address), 'shelf__link');
      if (book) anchor.classList.add('shelf__link--legible');
      anchor.append(
        createShelfGlyph(book),
        element('span', 'shelf__number', numberText),
        element('span', 'shelf__spine', spineText),
      );
      anchor.setAttribute(
        'aria-label',
        `${copy.volumeLabel} ${String(address.volume)}: ${spineText}`,
      );
      item.append(anchor);
    } else if (book?.id === currentBookId) {
      const row = element('span', 'shelf__row shelf__row--current');
      row.setAttribute('aria-current', 'location');
      row.append(
        createShelfGlyph(book, true),
        element('span', 'shelf__number', numberText),
        element('span', 'shelf__spine', spineText),
      );
      item.append(row);
    } else if (book) {
      const anchor = link(hashForBook(book.id), 'shelf__link shelf__link--legible');
      anchor.append(
        createShelfGlyph(book),
        element('span', 'shelf__number', numberText),
        element('span', 'shelf__spine', spineText),
      );
      anchor.setAttribute('aria-label', `${copy.volumeLabel} ${String(address.volume)}: ${book.title}`);
      item.append(anchor);
    } else {
      const anchor = link(hashForAddress(address), 'shelf__link');
      anchor.append(
        createShelfGlyph(book),
        element('span', 'shelf__number', numberText),
        element('span', 'shelf__spine', spineText),
      );
      anchor.setAttribute(
        'aria-label',
        `${copy.volumeLabel} ${String(address.volume)}: ${copy.notLegible}`,
      );
      item.append(anchor);
    }

    list.append(item);
  }

  return list;
}


/**
 * A quiet caption for the readable spines on a full shelf page. The compact
 * visual grid identifies each volume by number; this keeps readable titles
 * visible without printing "illegible" thirty-one times.
 */
export function createShelfLegibleKey(shelf: ShelfCoordinate): HTMLParagraphElement | null {
  const key = element('p', 'shelf__legible-key');
  let count = 0;
  for (const address of shelfVolumes(shelf)) {
    const book = bookAtAddress(address);
    if (!book) continue;
    if (count > 0) key.append(document.createTextNode(' · '));
    const text = `${String(address.volume).padStart(2, '0')} — ${book.title}`;
    const anchor = link(hashForAddress(address), 'shelf__legible-link', text);
    anchor.setAttribute('aria-label', `${copy.volumeLabel} ${String(address.volume)}: ${book.title}`);
    key.append(anchor);
    count += 1;
  }
  return count > 0 ? key : null;
}

/** In-page target for the compact shelf locator on book views. */
export const BOOK_EMBEDDED_SHELF_ID = 'book-shelf';

/** Full shelf context beside a book: address, count, and thirty-two positions. */
export function createEmbeddedShelf(shelf: ShelfCoordinate, currentBookId: string): HTMLElement {
  const aside = element('aside', 'book__shelf shelf shelf--embedded');
  aside.id = BOOK_EMBEDDED_SHELF_ID;
  aside.tabIndex = -1;
  aside.setAttribute('aria-label', copy.shelfEyebrow);
  appendShelfIntro(aside, shelf, 'h2');
  aside.append(createShelfList(shelf, 'embedded', currentBookId));
  return aside;
}
