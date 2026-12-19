interface Sizes<V> { options: { name: string; values: string[] }[]; variants: (V & { options: Record<string, string> })[] }

export function tidySizes<V>(detail: Sizes<V>): Sizes<V>;
