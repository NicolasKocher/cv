/** One reversible timeline driven entirely by document scrolling. */
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number, start: number, end: number) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};
export function macbookTimeline(progress: number) {
  const p = clamp(progress);
  const opening = ease(p, 0, .12);
  const zoom = ease(p, .12, .27) * (1 - ease(p, .82, .97));
  // Reading plateaus keep every page still before the next vertical transition.
  const page = ease(p, .37, .50) + ease(p, .58, .71);
  return { opening, zoom, page, chapter: Math.min(2, Math.round(page)) };
}
