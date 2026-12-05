import { GRAMMAR } from '../../data/content';
import type { GrammarItem } from '../../types/content';
import { CEFR_ORDER } from '../../types/content';

/** Urutan topologis grammar berdasarkan prasyarat (stabil: level CEFR lalu urutan data). */
export function grammarOrder(items: GrammarItem[] = GRAMMAR): GrammarItem[] {
  const byId = new Map(items.map((g) => [g.id, g]));
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const out: GrammarItem[] = [];
  const sorted = [...items].sort((a, b) => CEFR_ORDER.indexOf(a.cefr) - CEFR_ORDER.indexOf(b.cefr));
  const visit = (g: GrammarItem) => {
    if (visited.has(g.id)) return;
    if (visiting.has(g.id)) throw new Error(`Siklus prasyarat grammar di ${g.id}`);
    visiting.add(g.id);
    for (const p of g.prerequisites) {
      const pg = byId.get(p);
      if (pg) visit(pg);
    }
    visiting.delete(g.id);
    visited.add(g.id);
    out.push(g);
  };
  sorted.forEach(visit);
  return out;
}
