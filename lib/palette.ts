/** Colour helpers shared by server and client components (no content imports). */
/** Palette name → Tailwind classes, for content that stores a colour name. */
export const paletteBg: Record<string, string> = {
  blue: 'bg-blue', green: 'bg-green', purple: 'bg-purple', pink: 'bg-pink', yellow: 'bg-yellow', coral: 'bg-coral', navy: 'bg-navy',
};
export const paletteText: Record<string, string> = {
  blue: 'text-blue', green: 'text-green', purple: 'text-purple', pink: 'text-pink', yellow: 'text-yellow', coral: 'text-coral', navy: 'text-navy',
};

export const paletteHex: Record<string, string> = {
  blue: '#0064ec', green: '#00b273', purple: '#861fce', pink: '#fe76b4', yellow: '#ffc548', coral: '#ff3d37', navy: '#002763',
};
/** Text colour that reads well on a palette fill. */
export const onPalette = (c: string) => (['yellow', 'pink', 'green', 'coral'].includes(c) ? 'text-navy' : 'text-white');
/** Contrasting accent for shapes drawn on a palette fill. */
export const accentFor = (c: string) => (c === 'yellow' ? 'text-pink' : c === 'purple' || c === 'pink' ? 'text-yellow' : 'text-yellow');
export const shapeCycle = ['leaf', 'chevronUp', 'quarters', 'ring', 'circle', 'steps', 'clover', 'pyramid', 'arch', 'drop', 'wedge', 'bars'] as const;

