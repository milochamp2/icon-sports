const colours: Record<string, string> = {
  black: '#16191b', blk: '#16191b', white: '#ffffff', red: '#d8232a', blue: '#1f5fbf', green: '#1f8a45', yellow: '#f7d417', orange: '#f47b20', org: '#f47b20',
  maroon: '#6d1a2d', royal: '#1d3fa8', 'royal blue': '#1d3fa8', navy: '#14213f', pink: '#f07cab', purple: '#69409b', gold: '#d9a520', silver: '#b9c0c5', grey: '#8b959b',
  lime: '#a4d233', sky: '#79c3ea', 'sky blue': '#79c3ea', 'light blue': '#79c3ea', 'powder blue': '#a9d3ea', bottle: '#0d4a33', 'bottle green': '#0d4a33', 'dark green': '#0d4a33',
  emerald: '#0c9462', 'bright green': '#39b54a', 'fluro yellow': '#e6f52a', 'fluro green': '#5fe04a', 'fluro orange': '#ff7a1a', 'fluro pink': '#ff4fa0',
};

/** A CSS background for a colour option such as "Navy" or "Red / White", or undefined when it is not a known colour. */
export function swatch(name: string): string | undefined {
  const parts = name.toLowerCase().split('/').map(part => colours[part.trim()]);
  if (parts.some(part => !part)) return undefined;
  return parts.length > 1 ? `linear-gradient(135deg, ${parts[0]} 50%, ${parts[1]} 50%)` : parts[0];
}
