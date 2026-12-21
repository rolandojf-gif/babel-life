/**
 * The quiet room: the same paper, lamp and charcoal with nothing drifting, for
 * machines that cannot keep pace. Decided from how the page actually runs, not
 * from a guess at the hardware: core counts are rounded by some browsers for
 * privacy, and say nothing about a computer drawing without its graphics card.
 * Nothing is stored or sent. The decision lasts as long as the page is open.
 */

/** A frame at 60 Hz lasts 16.7 ms; from here on the reader sees it stumble. */
const SLOW_FRAME_MS = 25;

/** How long the page is listened to at a time. */
const SAMPLE_MS = 1500;

/** The entrance is the busiest moment and says little about the rest. */
const SETTLE_MS = 2500;

/** At or under this much memory (reported by Chromium only) nothing is tried. */
const MODEST_MEMORY_GB = 2;

export function isQuiet(): boolean {
  return document.documentElement.dataset.atmosphere === 'quiet';
}

function quieten(): void {
  document.documentElement.dataset.atmosphere = 'quiet';
}

/** Slow when at least a quarter of the frames arrive late, so one hiccup is forgiven. */
export function isSlowPace(intervals: readonly number[]): boolean {
  if (intervals.length === 0) return false;
  const sorted = [...intervals].sort((a, b) => a - b);
  return (sorted[Math.floor(sorted.length * 0.75)] ?? 0) >= SLOW_FRAME_MS;
}

/** Listen to a short run of frames, then stop. A hidden tab proves nothing. */
function samplePace(): void {
  const intervals: number[] = [];
  let started: number | undefined;
  let previous: number | undefined;
  const listen = (now: number): void => {
    if (document.hidden || isQuiet()) return;
    started ??= now;
    if (previous !== undefined) intervals.push(now - previous);
    previous = now;
    if (now - started < SAMPLE_MS) window.requestAnimationFrame(listen);
    else if (isSlowPace(intervals)) quieten();
  };
  window.requestAnimationFrame(listen);
}

/**
 * Watch the page at rest once it has settled, and once more on the first scroll
 * after that. `?atmosphere=quiet` or `?atmosphere=full` decides by hand.
 */
export function watchPace(): void {
  const asked = new URLSearchParams(window.location.search).get('atmosphere');
  if (asked === 'full') return;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (asked === 'quiet' || (memory !== undefined && memory <= MODEST_MEMORY_GB)) {
    quieten();
    return;
  }
  window.setTimeout(() => {
    samplePace();
    window.addEventListener('scroll', samplePace, { once: true, passive: true });
  }, SETTLE_MS);
}
