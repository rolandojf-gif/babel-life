import { copy, fill } from '../content/copy';
import { anotherLifeAfter, findBook } from '../library/catalog';
import {
  coordinateFor,
  formatCoordinate,
  shelfOf,
  step,
  type Coordinate,
  type ShelfCoordinate,
} from '../library/coordinates';
import { hashForAddress, hashForShelf } from '../library/routing';
import type { Book } from '../library/model';
import { ACCENTS, createIllustration } from './illustrations';
import { createCandleGlyph } from './motifs';
import { createNearbyVolumes } from './NearbyVolumes';
import { createEmbeddedShelf } from './shelfListing';
import { createShelfLocator } from './shelfLocator';
import { element, glyph, link, type ViewHandle } from './view';

const TIMESTAMP = /^\d{2}:\d{2}(:\d{2})?$/;

/**
 * The Library's note of this consultation: the clock on the reader's own device,
 * written down the way a reading room writes down that a volume was taken out.
 * It records the reading, and claims nothing whatever about the reader.
 */
function createConsultationLine(now: Date): HTMLParagraphElement {
  const hour = now.getHours();
  const hours = String(hour).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const day = copy.days[now.getDay()] ?? '';

  const stamp = element('time', 'consulted__time', `${hours}:${minutes}`);
  stamp.dateTime = `${hours}:${minutes}`;
  const template = hour === 1 ? copy.consultedSingular : copy.consulted;
  const [before, rest] = template.split('{time}');
  const [between, after] = (rest ?? '').split('{day}');

  const line = element('p', 'consulted');
  // The consultation is read by the same candle as the wall's preamble.
  line.append(
    createCandleGlyph(),
    document.createTextNode(before ?? ''),
    stamp,
  );
  line.append(document.createTextNode(`${between ?? ''}${day}${after ?? ''}`));
  return line;
}

function sameShelf(a: ShelfCoordinate, b: ShelfCoordinate): boolean {
  return a.hexagon === b.hexagon && a.wall === b.wall && a.shelf === b.shelf;
}

/**
 * Ephemeral provenance slip: shown on the verso only when the reader arrived
 * directly from an adjacent volume (same family, crossing, or shared physical
 * shelf). Holds no persistent history and vanishes on direct entry or wall visits.
 */
function createRemissionSlip(
  book: Book,
  coordinate: Coordinate,
  previousBookId: string | null,
): HTMLDivElement | null {
  if (previousBookId === null || previousBookId === book.id) return null;
  const previous = findBook(previousBookId);
  if (!previous) return null;

  const neighborEdge = previous.neighbors.find((edge) => edge.targetBookId === book.id);
  if (neighborEdge) {
    const slip = element('div', 'book__remission book__remission--family');
    slip.append(
      element(
        'p',
        'book__remission-note',
        fill(copy.remissionFamily, { title: previous.title, difference: neighborEdge.difference }),
      ),
    );
    return slip;
  }

  const crossingEdge = (previous.crossings ?? []).find((edge) => edge.targetBookId === book.id);
  if (crossingEdge) {
    const slip = element('div', 'book__remission book__remission--crossing');
    slip.append(
      element(
        'p',
        'book__remission-note',
        fill(copy.remissionCrossing, { title: previous.title, difference: crossingEdge.difference }),
      ),
    );
    const back = link(`#book=${previous.id}`, 'book__remission-back');
    back.append(
      glyph('backlink__arrow', '←'),
      document.createTextNode(fill(copy.remissionReturn, { title: previous.title })),
    );
    slip.append(back);
    return slip;
  }

  if (sameShelf(shelfOf(coordinateFor(previous.id)), shelfOf(coordinate))) {
    const slip = element('div', 'book__remission book__remission--shelf');
    slip.append(
      element(
        'p',
        'book__remission-note',
        fill(copy.remissionShelf, { title: previous.title }),
      ),
    );
    return slip;
  }

  return null;
}

function createPassage(book: Book): HTMLDivElement {
  const passage = element('div', 'passage');
  for (const paragraph of book.passage) {
    // A bare clock time opens several accounts; it is set as a stamp, not prose.
    const isStamp = TIMESTAMP.test(paragraph);
    passage.append(element('p', isStamp ? 'passage__stamp' : undefined, paragraph));
  }
  return passage;
}

function createBookVisual(book: Book, className = 'book__visual'): HTMLDivElement {
  const visual = element('div', className);
  visual.setAttribute('aria-hidden', 'true');
  visual.append(createIllustration(book.icon, ACCENTS[book.id]));
  return visual;
}

function createShelfWalk(coordinate: Coordinate): HTMLDivElement {
  const shelfWalk = element('div', 'shelfwalk');
  const previous = step(coordinate, -1n);
  const next = step(coordinate, 1n);
  if (previous) {
    const anchor = link(hashForAddress(previous), 'shelfwalk__link');
    anchor.append(glyph('backlink__arrow', '←'), document.createTextNode(copy.previousVolume));
    shelfWalk.append(anchor);
  }
  shelfWalk.append(link(hashForShelf(shelfOf(coordinate)), 'shelfwalk__link', copy.browseShelf));
  if (next) {
    const anchor = link(hashForAddress(next), 'shelfwalk__link');
    anchor.append(document.createTextNode(copy.nextVolume), glyph('card__arrow', '→'));
    shelfWalk.append(anchor);
  }
  return shelfWalk;
}

function createBookActions(book: Book): HTMLDivElement {
  const nextLife = anotherLifeAfter(book.id);
  const anotherLink = link(`#book=${nextLife.id}`, 'action action--primary', copy.anotherLife);
  const wallLink = link('#', 'action action--quiet');
  wallLink.append(glyph('backlink__arrow', '←'), document.createTextNode(copy.backToWall));
  const actions = element('div', 'book__actions');
  actions.append(anotherLink, wallLink);
  return actions;
}

/**
 * The running head of the printed sheet: the edition and the book's call mark
 * in the Library. The title stands just below it, so the head does not repeat
 * it. The screen has its own ways of saying both, so this line is set only on
 * paper.
 */
function createPrintHead(coordinate: Coordinate): HTMLParagraphElement {
  const head = element('p', 'print-head');
  head.setAttribute('aria-hidden', 'true');
  head.append(
    element('span', 'print-head__edition', copy.eyebrow),
    element('span', 'print-head__signature', formatCoordinate(coordinate)),
  );
  return head;
}

function createBackLink(): HTMLAnchorElement {
  const back = link('#', 'backlink');
  back.append(glyph('backlink__arrow', '←'), document.createTextNode(copy.backToWall));
  return back;
}

/** A discovered volume: left leaf, narrative, and the shelf it stands on. */
export function createBookView(bookId: string, address: Coordinate | null, previousBookId: string | null = null): ViewHandle {
  const book = findBook(bookId);
  if (!book) throw new Error(`No such book: ${bookId}`);
  const coordinate = address ?? coordinateFor(book.id);

  const root = element('article', 'book book--spread');
  // Entrance choreography: the spread rises as one cinematic beat on arrival.
  root.setAttribute('data-book-entrance', '');

  const title = element('h1', 'book__title', book.title);
  title.tabIndex = -1;

  const header = element('div', 'book__header');
  header.append(title, createBookVisual(book, 'book__header-motif'));

  // The motif stands on the verso as the book's plate, under the reading note.
  const verso = element('div', 'spread__verso');
  verso.append(
    element('p', 'found', copy.found),
    createShelfLocator(coordinate),
    createConsultationLine(new Date()),
  );
  const remission = createRemissionSlip(book, coordinate, previousBookId);
  if (remission) verso.append(remission);
  verso.append(createBookVisual(book));

  const gutter = element('div', 'spread__gutter');
  gutter.setAttribute('aria-hidden', 'true');

  const recto = element('div', 'spread__recto');
  recto.append(
    header,
    element('p', 'already-here', copy.alreadyHere),
    createPassage(book),
  );
  if (book.aftertaste !== '') recto.append(element('p', 'aftertaste', book.aftertaste));

  const shelfGutter = element('div', 'book__shelf-gutter');
  shelfGutter.setAttribute('aria-hidden', 'true');

  root.append(
    createPrintHead(coordinate),
    createBackLink(),
    recto,
    verso,
    gutter,
    shelfGutter,
    createEmbeddedShelf(shelfOf(coordinate), book.id),
    createNearbyVolumes(book, previousBookId),
    createShelfWalk(coordinate),
    createBookActions(book),
  );

  return {
    element: root,
    update(): void {},
    focus(): void {
      title.focus();
    },
  };
}
