/**
 * @vitest-environment jsdom
 *
 * The wall as a visitor meets it: twelve lives, the other fifteen, then all of
 * them — with nothing moving under their hands while they look.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWallOfLives } from '../src/views/WallOfLives';
import { mountAppShell } from '../src/views/AppShell';
import { createController } from '../src/library/controller';
import { copy } from '../src/content/copy';
import { catalog, findBook, PINNED_ROOT_IDS, TOTAL_ROOTS, wallBooks } from '../src/library/catalog';
import type { AppState } from '../src/library/model';
import * as locale from '../src/content/locale';

const SEED = 20260919n;

afterEach(() => {
  vi.restoreAllMocks();
});

function state(selection: AppState['wallSelection']): AppState {
  return {
    view: 'wall',
    wallSelection: selection,
    wallSeed: SEED,
    currentBookId: null,
    lastBookId: null,
    address: null,
    shelf: null,
  };
}

function mount() {
  const view = createWallOfLives(state('first'), {
    onSomethingStranger() {},
    onShowAll() {},
  });
  document.body.replaceChildren(view.element);
  return view;
}

function dealt(view: { element: HTMLElement }): string[] {
  return [...view.element.querySelectorAll('a.card')].map(
    (card) => card.getAttribute('href') ?? '',
  );
}

describe('the wall', () => {
  it('opens on twelve of the twenty-seven lives', () => {
    const view = mount();
    expect(dealt(view)).toHaveLength(12);
    expect(view.element.textContent).toContain('Twelve of twenty-seven books.');
  });

  it('leads with the premise of each life, and never with a title', () => {
    const view = mount();
    const hooks = [...view.element.querySelectorAll('.card__hook')].map((node) => node.textContent);
    expect(hooks).toEqual(wallBooks('first', SEED).map((book) => book.hook));

    // Structural, not textual: a premise may quote its own title, as 14 March
    // does. What the wall must not do is present one as a title.
    expect(view.element.querySelector('.card__title, .book__title')).toBeNull();
    for (const card of view.element.querySelectorAll('.card__eyebrow')) {
      expect(card.textContent).toBe(copy.cardEyebrow);
    }
  });

  it('shows the other fifteen when asked for something stranger', () => {
    const view = mount();
    const opening = dealt(view);
    view.update(state('second'));
    const stranger = dealt(view);

    expect(stranger).toHaveLength(15);
    expect(stranger.some((href) => opening.includes(href))).toBe(false);
  });

  it('opens out to all twenty-seven without moving a card', () => {
    const fromFirst = mount();
    const opening = dealt(fromFirst);
    fromFirst.update(state('all'));
    const everythingFromFirst = dealt(fromFirst);
    expect(everythingFromFirst).toHaveLength(27);
    expect(everythingFromFirst.slice(0, 12)).toEqual(opening);
    expect(everythingFromFirst.slice(12)).toEqual(
      wallBooks('second', SEED).map((book) => `#book=${book.id}`),
    );
    expect(fromFirst.element.textContent).toContain('All twenty-seven books.');

    const fromSecond = mount();
    fromSecond.update(state('second'));
    const stranger = dealt(fromSecond);
    fromSecond.update(state('all'));
    const everythingFromSecond = dealt(fromSecond);
    expect(everythingFromSecond).toHaveLength(27);
    expect(everythingFromSecond.slice(0, 15)).toEqual(stranger);
    expect(everythingFromSecond.slice(15)).toEqual(opening);
    expect(fromSecond.element.textContent).toContain('All twenty-seven books.');
  });

  it('deals the same wall for a visit, however often it is redrawn', () => {
    const view = mount();
    const opening = dealt(view);
    view.update(state('all'));
    view.update(state('first'));
    expect(dealt(view)).toEqual(opening);
  });

  it('puts an action away rather than disabling it', () => {
    const view = mount();
    const labels = () => [...view.element.querySelectorAll('button')].map((b) => b.textContent);
    expect(labels()).toEqual([copy.somethingStranger, copy.showAll]);

    view.update(state('second'));
    expect(labels()).toEqual([copy.showAll]);

    view.update(state('all'));
    expect(labels()).toEqual([]);
    expect(view.element.querySelectorAll('[disabled]')).toHaveLength(0);
  });

  it('sends every card to its own volume', () => {
    const view = mount();
    view.update(state('all'));
    const hrefs = dealt(view);
    expect(new Set(hrefs).size).toBe(27);
    for (const href of hrefs) expect(href).toMatch(/^#book=b\d{4}$/);
    const roots = catalog.books.filter((book) => book.kind === 'root').map((book) => book.id);
    expect(hrefs.map((href) => href.replace('#book=', '')).sort()).toEqual([...roots].sort());
  });

  it('focuses the first newly revealed card when the wall opens out', () => {
    const view = mount();
    const openingCount = dealt(view).length;
    view.update(state('all'));
    const cards = [...view.element.querySelectorAll('a.card')];

    view.focus('wallAppended');

    expect(document.activeElement).toBe(cards[openingCount]);
    expect(document.activeElement).not.toBe(cards[0]);
  });

  it('focuses the first card show-all actually adds, whichever deal it opens from', () => {
    // From the opening deal, the fifteen others arrive after the twelve.
    const fromFirst = mount();
    fromFirst.update(state('all'));
    fromFirst.focus('wallAppended');
    expect(document.activeElement).toBe(fromFirst.element.querySelectorAll('a.card')[12]);

    // From the stranger deal, the twelve arrive after the fifteen on screen so
    // the visitor's reading position is preserved without jumping back to cards[0].
    const fromSecond = mount();
    fromSecond.update(state('second'));
    fromSecond.update(state('all'));
    fromSecond.focus('wallAppended');
    const cards = fromSecond.element.querySelectorAll('a.card');
    expect(document.activeElement).toBe(cards[15]);
    expect(document.activeElement).not.toBe(cards[0]);
    expect(cards[15]?.getAttribute('href')).toBe(`#book=${wallBooks('first', SEED)[0]!.id}`);
  });

  it('still focuses the first card when the stranger grid replaces the wall', () => {
    const view = mount();
    view.update(state('second'));
    view.focus('wallGrid');
    expect(document.activeElement).toBe(view.element.querySelector('a.card'));
  });

  it('speaks each scale figure as a power and hides the visual superscript from that reading', () => {
    const view = mount();
    const figures = [...view.element.querySelectorAll('.masthead__scale-value')];
    expect(figures).toHaveLength(2);

    const spoken = figures.map((figure) => figure.querySelector('.visually-hidden')?.textContent);
    expect(spoken).toEqual([
      'approximately 1.96 times ten to the power of 1,834,097 books',
      '≈ 10 to the power of 80 atoms',
    ]);

    expect(figures[0]?.querySelector('[aria-hidden="true"]')?.textContent).toBe(
      '≈ 1.96 × 101,834,097 books',
    );

    for (const figure of figures) {
      const visual = figure.querySelector('[aria-hidden="true"]');
      expect(visual?.querySelector('sup.masthead__scale-exponent')?.textContent).toMatch(/\d/);
      expect(figure.querySelector('.visually-hidden sup')).toBeNull();
      expect(visual?.textContent).not.toContain('to the power of');
    }
  });

  it('marks each scale figure with a silent motif and leaves the labels as plain text', () => {
    const view = mount();
    const labels = [...view.element.querySelectorAll('.masthead__scale-label')];
    expect(labels.map((label) => label.textContent)).toEqual([
      copy.libraryScaleLabel,
      copy.universeScaleLabel,
    ]);
    for (const label of labels) {
      const motif = label.querySelector('svg.masthead__motif');
      expect(motif?.getAttribute('aria-hidden')).toBe('true');
      expect(motif?.getAttribute('focusable')).toBe('false');
    }
    expect(view.element.querySelector('.masthead__scale [tabindex], .masthead__scale a, .masthead__scale button')).toBeNull();
  });

  it('speaks the Spanish scale figures as elevated powers', () => {
    vi.spyOn(locale, 'getLocale').mockReturnValue('es');
    const view = mount();
    const spoken = [...view.element.querySelectorAll('.masthead__scale-value')].map(
      (figure) => figure.querySelector('.visually-hidden')?.textContent,
    );
    expect(spoken).toEqual([
      'aproximadamente 1,96 por diez elevado a 1.834.097 libros',
      '≈ 10 elevado a 80 átomos',
    ]);
  });
});

describe('the wall’s deal and its count', () => {
  function ids(view: { element: HTMLElement }): string[] {
    return dealt(view).map((href) => href.replace('#book=', ''));
  }

  function countLine(view: { element: HTMLElement }): string {
    return view.element.querySelector('.wall__count')?.textContent ?? '';
  }

  it('deals five pinned roots and seven more, then the other fifteen, then all twenty-seven', () => {
    const view = mount();
    const opening = ids(view);
    expect(opening).toHaveLength(12);
    expect(opening.slice(0, 5)).toEqual(['b0041', 'b0010', 'b0074', 'b0047', 'b0038']);
    expect(opening.slice(0, 5)).toEqual([...PINNED_ROOT_IDS]);

    view.update(state('second'));
    const stranger = ids(view);
    expect(stranger).toHaveLength(15);
    expect(stranger.filter((id) => opening.includes(id))).toEqual([]);
    const roots = catalog.books.filter((book) => book.kind === 'root').map((book) => book.id);
    expect([...opening, ...stranger].sort()).toEqual([...roots].sort());

    view.update(state('all'));
    const all = ids(view);
    expect(all).toHaveLength(27);
    expect([...all].sort()).toEqual([...roots].sort());
  });

  it('prints the number of cards actually on the wall', () => {
    const view = mount();
    expect(countLine(view)).toBe('Twelve of twenty-seven books.');
    expect(dealt(view)).toHaveLength(12);

    view.update(state('second'));
    expect(countLine(view)).toBe('Fifteen of twenty-seven books.');
    expect(dealt(view)).toHaveLength(15);

    view.update(state('all'));
    expect(countLine(view)).toBe('All twenty-seven books.');
    expect(dealt(view)).toHaveLength(27);
  });

  it('prints the same counts in the Spanish edition', () => {
    vi.spyOn(locale, 'getLocale').mockReturnValue('es');
    const view = mount();
    expect(countLine(view)).toBe('Doce de veintisiete libros.');
    view.update(state('second'));
    expect(countLine(view)).toBe('Quince de veintisiete libros.');
    view.update(state('all'));
    expect(countLine(view)).toBe('Los veintisiete libros.');
  });

  it('has a spelled number for every count the wall can show, in both editions', () => {
    for (const edition of ['en', 'es'] as const) {
      vi.spyOn(locale, 'getLocale').mockReturnValue(edition);
      expect(copy.countWords).toHaveLength(TOTAL_ROOTS + 1);
      expect(copy.wallCountPartial).toContain('{count}');
    }
  });

  it('takes the total from the catalogue, not from the copy, in both editions', () => {
    for (const edition of ['en', 'es'] as const) {
      vi.spyOn(locale, 'getLocale').mockReturnValue(edition);
      expect(copy.wallCountPartial).toContain('{total}');
      expect(copy.wallCountAll).toContain('{total}');
      for (const template of [copy.wallCountPartial, copy.wallCountAll]) {
        expect(template).not.toMatch(/\d|twenty|veinti/i);
      }
    }
  });
});

describe('the dedication', () => {
  const DEDICATIONS = {
    en: 'For Jorge Luis Borges, who imagined the Library.',
    es: 'A Jorge Luis Borges, que imaginó la Biblioteca.',
  } as const;

  it('closes the wall in every deal, in both editions', () => {
    for (const edition of ['en', 'es'] as const) {
      vi.spyOn(locale, 'getLocale').mockReturnValue(edition);
      const view = mount();
      for (const selection of ['first', 'second', 'all'] as const) {
        view.update(state(selection));
        const last = view.element.lastElementChild;
        expect(last?.className).toBe('wall__dedication');
        expect(last?.textContent).toBe(DEDICATIONS[edition]);
      }
    }
  });

  it('follows the count line directly once every book is on the wall', () => {
    for (const edition of ['en', 'es'] as const) {
      vi.spyOn(locale, 'getLocale').mockReturnValue(edition);
      const view = mount();
      view.update(state('all'));
      const count = view.element.querySelector('.wall__count');
      const actions = view.element.querySelector('.wall__actions');
      expect(count?.textContent).toBe(edition === 'en' ? 'All twenty-seven books.' : 'Los veintisiete libros.');
      // Nothing left to press, so nothing stands between the count and the dedication.
      expect(actions?.childElementCount).toBe(0);
      expect(actions?.previousElementSibling).toBe(count);
      expect(actions?.nextElementSibling?.className).toBe('wall__dedication');
    }
  });

  it('is a line to read, not a control', () => {
    const view = mount();
    const dedication = view.element.querySelector('.wall__dedication');
    expect(dedication?.tagName).toBe('P');
    expect(dedication?.querySelector('a, button')).toBeNull();
  });
});

describe('returning to the wall from a book', () => {
  // Each case mounts its own shell; an earlier one must not hear later navigation.
  const listening: [string, EventListenerOrEventListenerObject][] = [];
  afterEach(() => {
    for (const [type, listener] of listening.splice(0)) window.removeEventListener(type, listener);
  });

  function open() {
    window.location.hash = '';
    const root = document.createElement('div');
    document.body.replaceChildren(root);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const listen = window.addEventListener.bind(window);
    vi.spyOn(window, 'addEventListener').mockImplementation((type, listener, options) => {
      if (listener) listening.push([type, listener]);
      listen(type, listener, options);
    });
    let render: ReturnType<typeof mountAppShell> = () => {};
    const controller = createController((next, hint) => render(next, hint), SEED);
    render = mountAppShell(root, controller);
    controller.start();
    return { controller, scrollTo };
  }

  function navigate(hash: string): void {
    window.location.hash = hash;
    window.dispatchEvent(new window.HashChangeEvent('hashchange'));
  }

  const card = (rootId: string) =>
    [...document.querySelectorAll<HTMLAnchorElement>('a.card')].find(
      (node) => node.getAttribute('href') === `#book=${rootId}`,
    );

  it('hands focus back to the card of the family just read, without scrolling to the top', () => {
    const { scrollTo } = open();
    const rootId = wallBooks('first', SEED)[9]!.id;
    const nearbyId = findBook(rootId)!.neighbors[0]!.targetBookId;

    navigate(`#book=${rootId}`);
    navigate(`#book=${nearbyId}`);
    scrollTo.mockClear();
    navigate('');

    expect(document.activeElement).toBe(card(rootId));
    expect(scrollTo).not.toHaveBeenCalled();
    // The index still rests on the book the visitor closed, the nearby one.
    expect(document.querySelector('.library-index__locator')?.getAttribute('data-book')).toBe(nearbyId);
  });

  it('finds the card again once the whole wall is showing', () => {
    const { controller, scrollTo } = open();
    controller.showAll();
    const rootId = wallBooks('second', SEED)[14]!.id;

    navigate(`#book=${rootId}`);
    scrollTo.mockClear();
    navigate('');

    expect(document.activeElement).toBe(card(rootId));
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('opens at the top when the family is not in the deal on show', () => {
    const { scrollTo } = open();
    const rootId = wallBooks('second', SEED)[0]!.id;

    navigate(`#book=${rootId}`);
    scrollTo.mockClear();
    navigate('');

    expect(card(rootId)).toBeUndefined();
    expect(document.activeElement).toBe(document.getElementById('wall-heading'));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
