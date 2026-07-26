'use client';

import { useEffect } from 'react';

/**
 * Shared client controller for pagebuilder blocks that need a little JS to
 * actually function — countdown timers, progress bars, and tabs.
 *
 * The sanitizer strips every <script>, including from premade blocks, so this
 * behavior ships as reviewed platform code keyed off the data-* attributes
 * already in the block markup — never as per-block inline JS. See README.md.
 *
 * Mounted once per page (e.g. the builder canvas root and the published page).
 * Uses querySelectorAll + a MutationObserver so blocks inserted live in the
 * builder canvas are picked up automatically.
 */

const countdownIntervals = new Set<number>();
const boundTabs = new WeakSet<HTMLElement>();
const boundProgress = new WeakSet<HTMLElement>();

function setText(el: Element | null, text: string): void {
  if (el) el.textContent = text;
}

function formatMoney(n: number): string {
  return `$${n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

// ── Countdown ────────────────────────────────────────────────────────────
function initCountdown(block: HTMLElement): void {
  const target = block.getAttribute('data-countdown-target');
  const duration = block.getAttribute('data-countdown-duration-seconds');
  if (!target && !duration) return;

  let endTime: number;
  if (target) {
    const parsed = Date.parse(target);
    if (Number.isNaN(parsed)) return;
    endTime = parsed;
  } else {
    endTime = Date.now() + (parseInt(duration!, 10) || 0) * 1000;
  }

  const tick = () => {
    const remainingMs = Math.max(0, endTime - Date.now());
    const totalSec = Math.floor(remainingMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    setText(block.querySelector('[data-countdown-days]'), String(days).padStart(2, '0'));
    setText(block.querySelector('[data-countdown-hours]'), String(hours).padStart(2, '0'));
    setText(block.querySelector('[data-countdown-minutes]'), String(minutes).padStart(2, '0'));
    setText(block.querySelector('[data-countdown-seconds]'), String(seconds).padStart(2, '0'));

    const mmss = block.querySelector('[data-countdown-mmss]');
    if (mmss) {
      const mm = Math.floor(hours * 60 + minutes);
      mmss.textContent = `${String(mm).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    const fill = block.querySelector<HTMLElement>('[data-countdown-progress]');
    if (fill && duration) {
      const total = parseInt(duration, 10) || 1;
      const pct = Math.max(0, Math.min(100, (remainingMs / 1000 / total) * 100));
      fill.style.width = `${pct}%`;
    }
  };

  tick();
  countdownIntervals.add(window.setInterval(tick, 1000));
}

// ── Tabs ─────────────────────────────────────────────────────────────────
function initTabs(block: HTMLElement): void {
  const triggers = Array.from(block.querySelectorAll<HTMLElement>('[data-tab-trigger]'));
  if (triggers.length === 0) return;

  // Active styling is declared explicitly on the block wrapper via
  // data-tab-active-class (e.g. "text-sm font-semibold text-slate-900 border-b-2 border-slate-900"),
  // matching what the default-active first trigger already shows unclicked.
  // This removes the implicit "first trigger is active" convention — a block author
  // must declare the active classes, so a new tab block can't silently ship with a
  // broken active style. The fallback only exists for ad-hoc/legacy markup and
  // warns loudly so the omission is caught, not hidden.
  const declared = block.getAttribute('data-tab-active-class');
  const activeClass = declared && declared.trim().length > 0
    ? declared.trim()
    : (console.warn(
        '[PagebuilderRuntime] tabs block is missing data-tab-active-class; falling back to the first trigger\'s className. Declare it explicitly on [data-tabs-block].',
        block,
      ), triggers[0].className);

  const originals = new Map<HTMLElement, string>();
  triggers.forEach((t) => originals.set(t, t.className));

  const activate = (trigger: HTMLElement) => {
    const value = trigger.getAttribute('data-tab-trigger')!;
    block.querySelectorAll<HTMLElement>('[data-tab-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-tab-panel') !== value);
    });
    triggers.forEach((t) => {
      t.className = t === trigger ? activeClass : (originals.get(t) ?? t.className);
    });
  };

  triggers.forEach((t) =>
    t.addEventListener('click', () => activate(t))
  );
}

// ── Progress bars ────────────────────────────────────────────────────────
function initProgress(block: HTMLElement): void {
  const goal = parseFloat(block.getAttribute('data-progress-goal') || '100');
  if (Number.isNaN(goal)) return;

  const apply = (value: number) => {
    const pct = Math.max(0, Math.min(100, (value / goal) * 100));
    const fill = block.querySelector<HTMLElement>('[data-progress-fill]');
    if (fill) fill.style.width = `${pct}%`;
    const remaining = block.querySelector('[data-progress-remaining]');
    if (remaining) remaining.textContent = formatMoney(Math.max(0, goal - value));
  };

  // Optional static value baked into the markup.
  const valueAttr = block.getAttribute('data-progress-value');
  if (valueAttr != null) apply(parseFloat(valueAttr) || 0);

  // Live updates from the cart (e.g. dispatchProgressUpdate(currentTotal)).
  block.addEventListener('pagebuilder:progress', ((e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (detail && typeof detail.value === 'number') apply(detail.value);
  }) as EventListener);
}

function initAll(): void {
  // Countdowns re-init fully each pass so blocks swapped live in the canvas
  // don't leak/stack intervals.
  countdownIntervals.forEach((id) => window.clearInterval(id));
  countdownIntervals.clear();
  document
    .querySelectorAll<HTMLElement>('[data-countdown-block]')
    .forEach(initCountdown);

  // Tabs/progress bind once per element (WeakSet) to avoid duplicate
  // listeners when the canvas re-renders around them.
  document.querySelectorAll<HTMLElement>('[data-tabs-block]').forEach((el) => {
    if (!boundTabs.has(el)) {
      boundTabs.add(el);
      initTabs(el);
    }
  });
  document.querySelectorAll<HTMLElement>('[data-progress-block]').forEach((el) => {
    if (!boundProgress.has(el)) {
      boundProgress.add(el);
      initProgress(el);
    }
  });
}

/** Push a cart total (or any current value) into every progress bar on the page. */
export function dispatchProgressUpdate(value: number): void {
  document.dispatchEvent(new CustomEvent('pagebuilder:progress', { detail: { value } }));
}

/**
 * Mount once per page that renders pagebuilder blocks. Picks up blocks present
 * at mount and any inserted later via MutationObserver.
 */
export default function PagebuilderRuntime() {
  useEffect(() => {
    initAll();
    let timer: number | undefined;
    const observer = new MutationObserver(() => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(initAll, 150);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (timer) window.clearTimeout(timer);
      countdownIntervals.forEach((id) => window.clearInterval(id));
      countdownIntervals.clear();
    };
  }, []);

  return null;
}
