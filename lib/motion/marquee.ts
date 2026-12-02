/**
 * A line too long for the device's screen comes round like a car stereo's: it rests, then
 * scrolls left a dot column at a time until it comes round to the start again, and again,
 * for as long as it is on the screen (the owner's choice, for the whole song). Under reduced
 * motion it rests cut short with an ellipsis. Shared by the HTML screen and the 3D one.
 */
export const MARQUEE = {
  /** How long it rests at the start of each pass, in ms. */
  rest: 1500,
  /** How fast it scrolls, in its own font size a second. */
  speed: 3,
  /** The space before it comes round again, in its own font size. */
  gap: 2,
  /** How far it steps at a time (about one of Doto's dot columns), in its own font size. */
  dot: 0.1,
};

/** How long one pass takes, in ms, for a line that moves `shift` px at `size` px type. */
// `shift` is the line's own width plus the gap, so at the end of a pass the trailing copy sits
// exactly where the line started and the next pass begins without a visible jump.
export const marqueePass = (shift: number, size: number) => MARQUEE.rest + (shift / (size * MARQUEE.speed)) * 1000;

/** How far a marquee has moved `ms` into it, in px (whole dot columns). */
// The 3D screen redraws its canvas texture every frame, so it asks for the position directly;
// the HTML screen gets the same motion from a Web Animation with steps() built on marqueePass.
export function marqueeAt(ms: number, shift: number, size: number): number {
  const pass = marqueePass(shift, size);
  // Every pass is identical, so only the time into the current one matters, however long it has run.
  const t = ms % pass;
  if (t <= MARQUEE.rest) return 0;
  const dot = MARQUEE.dot * size;
  // Snap to whole dot columns so it ticks like an LCD rather than gliding, and clamp so rounding
  // near the end of a pass can never overshoot the wrap point.
  return Math.min(shift, Math.round((((t - MARQUEE.rest) / (pass - MARQUEE.rest)) * shift) / dot) * dot);
}
