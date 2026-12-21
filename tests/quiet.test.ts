/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isQuiet, isSlowPace, watchPace } from '../src/views/quiet';

let now = 0;
let frames: FrameRequestCallback[] = [];

/** Run the page at one frame every `ms` until nobody asks for another. */
function runAt(ms: number): number {
  let count = 0;
  while (frames.length > 0 && count < 1000) {
    const due = frames;
    frames = [];
    now += ms;
    count += 1;
    for (const frame of due) frame(now);
  }
  return count;
}

beforeEach(() => {
  now = 0;
  frames = [];
  vi.useFakeTimers();
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame));
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  delete document.documentElement.dataset.atmosphere;
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  // A scroll left unspent by one case must not reach the next.
  window.dispatchEvent(new Event('scroll'));
  Reflect.deleteProperty(navigator, 'deviceMemory');
  delete document.documentElement.dataset.atmosphere;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('the quiet room', () => {
  it('forgives a hiccup but not a steady stumble', () => {
    expect(isSlowPace([])).toBe(false);
    expect(isSlowPace([...Array<number>(80).fill(16.7), 300, 120])).toBe(false);
    expect(isSlowPace(Array<number>(40).fill(33.3))).toBe(true);
    expect(isSlowPace([...Array<number>(60).fill(16.7), ...Array<number>(40).fill(33.3)])).toBe(true);
  });

  it('leaves the room alone at full pace, and stops listening', () => {
    watchPace();
    expect(frames).toHaveLength(0);
    vi.runAllTimers();
    expect(runAt(16.7)).toBeLessThan(100);
    expect(frames).toHaveLength(0);
    expect(isQuiet()).toBe(false);
  });

  it('goes quiet when the page cannot keep pace', () => {
    watchPace();
    vi.runAllTimers();
    runAt(45);
    expect(isQuiet()).toBe(true);
  });

  it('listens once more on the first scroll, and only once', () => {
    watchPace();
    vi.runAllTimers();
    runAt(16.7);
    window.dispatchEvent(new Event('scroll'));
    expect(frames).toHaveLength(1);
    runAt(16.7);
    window.dispatchEvent(new Event('scroll'));
    expect(frames).toHaveLength(0);
  });

  it('starts quiet on very little memory', () => {
    Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: 2 });
    watchPace();
    expect(isQuiet()).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('can be decided by hand from the address', () => {
    window.history.replaceState(null, '', '/?atmosphere=quiet');
    watchPace();
    expect(isQuiet()).toBe(true);

    delete document.documentElement.dataset.atmosphere;
    window.history.replaceState(null, '', '/?atmosphere=full');
    watchPace();
    expect(vi.getTimerCount()).toBe(0);
    expect(isQuiet()).toBe(false);
  });
});
