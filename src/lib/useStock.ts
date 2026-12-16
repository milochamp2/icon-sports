import { useEffect, useState } from 'react';
import type { Stock } from './stock';

const FRESH_MS = 5 * 60 * 1000;
const AT_ONCE = 4;

const known = new Map<string, { stock: Stock; at: number }>();
const listeners = new Map<string, Set<() => void>>();
const queue: string[] = [];
let running = 0;

async function load(id: string): Promise<Stock> {
  try {
    const response = await fetch(`/api/stock?id=${encodeURIComponent(id)}`);
    return response.ok ? await response.json() as Stock : { state: 'unknown' };
  } catch {
    return { state: 'unknown' };
  }
}

function run() {
  while (running < AT_ONCE && queue.length) {
    const id = queue.shift()!;
    // The shopper may have moved to another page while this was waiting.
    if (!listeners.has(id)) continue;
    running++;
    load(id).then(stock => {
      known.set(id, { stock, at: Date.now() });
      running--;
      listeners.get(id)?.forEach(notify => notify());
      run();
    });
  }
}

/** Live stock for these products, filled in as the answers arrive. `urgent` jumps the queue. */
export function useStocks(ids: string[], urgent = false): Record<string, Stock | undefined> {
  const [, refresh] = useState(0);
  const wanted = [...new Set(ids)].sort().join(' ');
  useEffect(() => {
    const list = wanted ? wanted.split(' ') : [];
    const notify = () => refresh(count => count + 1);
    for (const id of list) {
      if (!listeners.has(id)) listeners.set(id, new Set());
      listeners.get(id)!.add(notify);
      const last = known.get(id);
      if (last && last.stock.state !== 'unknown' && Date.now() - last.at < FRESH_MS) continue;
      const waiting = queue.indexOf(id);
      if (waiting >= 0) { if (!urgent) continue; queue.splice(waiting, 1); }
      if (urgent) queue.unshift(id); else queue.push(id);
    }
    run();
    return () => {
      for (const id of list) {
        listeners.get(id)?.delete(notify);
        if (!listeners.get(id)?.size) listeners.delete(id);
      }
    };
  }, [wanted, urgent]);
  return Object.fromEntries(ids.map(id => [id, known.get(id)?.stock]));
}

export const useStock = (id: string | undefined, urgent = false): Stock | undefined => useStocks(id ? [id] : [], urgent)[id ?? ''];
