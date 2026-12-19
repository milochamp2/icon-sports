import type { Stock } from '../src/lib/stock';

export function parseStock(html: string, club?: boolean): Stock | null;
export function keepOrder<T extends { id: string }>(items: T[], before: { id: string }[]): T[];
