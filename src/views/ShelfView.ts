import { copy } from '../content/copy';
import { findBook } from '../library/catalog';
import {
  accessionAt,
  coordinateAt,
  positionOf,
  SHELF_LENGTH,
  shelfOf,
  type ShelfCoordinate,
} from '../library/coordinates';
import { pageAt, SYMBOLS_PER_LINE } from '../library/pages';
import { hashForShelf, parseRoute } from '../library/routing';
import { appendShelfIntro, createShelfLegibleKey, createShelfList } from './shelfListing';
import { element, glyph, link, type ViewHandle } from './view';

function volumeFrom(node: EventTarget | null): number | undefined {
  if (!(node instanceof Element)) return undefined;
  const anchor = node.closest('a.shelf__link');
  const href = anchor?.getAttribute('href');
  if (href === null || href === undefined) return undefined;
  const route = parseRoute(href);
  return route.kind === 'address' ? route.coordinate.volume : undefined;
}

/**
 * Thirty-two addresses in a row. The Library is mostly unreadable, and this is
 * where a visitor sees that: the volume they came from stands among thirty-one
 * addresses this edition cannot print.
 */
export function createShelfView(shelf: ShelfCoordinate): ViewHandle {
  const root = element('div', 'shelf shelf--page');

  const back = link('#', 'backlink');
  back.append(glyph('backlink__arrow', '←'), document.createTextNode(copy.backToWall));

  appendShelfIntro(root, shelf, 'h1', -1);

  // B4: a fixed-height test-line strip showing either the canonical 80-symbol
  // opening line of an unreadable volume or the clean title of a legible one.
  const specimen = element('div', 'shelf__specimen');
  specimen.dataset.state = 'idle';
  const specimenSymbols = element('span', 'shelf__specimen-symbols');
  specimenSymbols.setAttribute('aria-hidden', 'true');
  const specimenTitle = element('span', 'shelf__specimen-title');
  specimen.append(specimenSymbols, specimenTitle);

  const list = createShelfList(shelf, 'page');
  root.append(specimen, list);

  const specimenCache = new Map<number, string>();
  let pointerVolume: number | undefined;
  let focusVolume: number | undefined;

  function renderSpecimen(): void {
    const volume = pointerVolume ?? focusVolume;
    if (volume === undefined) {
      specimen.dataset.state = 'idle';
      specimenSymbols.textContent = '';
      specimenTitle.textContent = '';
      return;
    }

    const position = positionOf({ ...shelf, volume });
    if (position === undefined) {
      specimen.dataset.state = 'idle';
      specimenSymbols.textContent = '';
      specimenTitle.textContent = '';
      return;
    }

    const accession = accessionAt(position);
    const book = accession !== undefined ? findBook(accession) : undefined;
    if (book) {
      specimen.dataset.state = 'legible';
      specimenSymbols.textContent = '';
      specimenTitle.textContent = book.title;
      return;
    }

    let line = specimenCache.get(volume);
    if (line === undefined) {
      line = pageAt(position, SYMBOLS_PER_LINE);
      specimenCache.set(volume, line);
    }
    specimen.dataset.state = 'illegible';
    specimenTitle.textContent = '';
    specimenSymbols.textContent = line;
  }

  list.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    const volume = volumeFrom(event.target);
    if (volume === undefined) return;
    pointerVolume = volume;
    renderSpecimen();
  });
  list.addEventListener('pointerout', (event) => {
    if (volumeFrom(event.target) === undefined || volumeFrom(event.relatedTarget) !== undefined) {
      return;
    }
    pointerVolume = undefined;
    renderSpecimen();
  });
  list.addEventListener('focusin', (event) => {
    const volume = volumeFrom(event.target);
    if (volume === undefined) return;
    pointerVolume = undefined;
    focusVolume = volume;
    renderSpecimen();
  });
  list.addEventListener('focusout', (event) => {
    if (volumeFrom(event.target) === undefined || volumeFrom(event.relatedTarget) !== undefined) {
      return;
    }
    focusVolume = undefined;
    renderSpecimen();
  });

  const legibleKey = createShelfLegibleKey(shelf);
  if (legibleKey) root.append(legibleKey);

  // The shelf either side, so the walk does not stop at thirty-two.
  const first = positionOf({ ...shelf, volume: 1 });
  const actions = element('div', 'book__actions');
  if (first !== undefined) {
    const stride = BigInt(SHELF_LENGTH);
    const previous = shelfOf(coordinateAt(first - stride));
    const next = shelfOf(coordinateAt(first + stride));
    const back1 = link(hashForShelf(previous), 'action action--quiet');
    back1.append(glyph('backlink__arrow', '←'), document.createTextNode(copy.previousShelf));
    const forward = link(hashForShelf(next), 'action action--quiet');
    forward.append(document.createTextNode(copy.nextShelf), glyph('card__arrow', '→'));
    actions.append(back1, forward);
  }

  root.prepend(back);
  root.append(actions);

  return {
    element: root,
    update(): void {},
    focus(): void {
      const focusTarget = root.querySelector('.shelf__address');
      if (focusTarget instanceof HTMLElement) focusTarget.focus();
    },
  };
}
