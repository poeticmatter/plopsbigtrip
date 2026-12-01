function parseHex(hex: string): [number, number, number] {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (match === null) throw new Error(`mixColor expects #rrggbb colours, got "${hex}"`);
  const value = parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Blends two #rrggbb colours; amount 0 gives `from`, 1 gives `to`. Used to clear murky water step by step. */
export function mixColor(from: string, to: string, amount: number): string {
  const clamped = Math.min(1, Math.max(0, amount));
  const start = parseHex(from);
  const end = parseHex(to);
  const mixed = start.map((channel, index) => Math.round(channel + (end[index] - channel) * clamped));
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}
