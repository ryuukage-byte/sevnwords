import { curriculumOrder } from '../curriculum/curriculum';
import { cefrOf, labelOf } from '../../data/content';
import { seeded, sample } from '../../utils/random';

export const TOWER_FLOORS = 100;

export interface TowerFloor {
  floor: number;
  tower: 1 | 2;
  guardian: boolean;
  /** materi yang diuji (membawa entityId → clear memperbarui mastery) */
  items: string[];
  title: string;
  baseExp: number;
}

/**
 * Lantai dibangun deterministik dari urutan kurikulum.
 * Menara 1 (001–016): Sounds & kata pertama. Menara 2 (017–100): kata, word parts, grammar A1–A2+.
 * Setiap lantai kelipatan 10 adalah Penjaga (ulangan campuran 8 soal).
 */
export function buildFloor(floor: number): TowerFloor {
  const order = curriculumOrder();
  const tower: 1 | 2 = floor <= 16 ? 1 : 2;
  const guardian = floor % 10 === 0;
  const perFloor = 4;
  let items: string[];
  if (guardian) {
    const upto = Math.min(order.length, Math.max(8, Math.floor((floor / TOWER_FLOORS) * order.length)));
    items = sample(order.slice(0, upto), 8, seeded(floor * 7919));
  } else {
    const start = ((floor - 1) * perFloor) % order.length;
    items = [];
    for (let i = 0; i < perFloor; i++) items.push(order[(start + i) % order.length]);
  }
  const main = items[0];
  const cefr = cefrOf(main);
  const title = guardian ? `Penjaga Lantai ${floor}` : `${labelOf(main)}${items[1] ? ' · ' + labelOf(items[1]) : ''}`;
  const baseExp = (guardian ? 120 : 40) + (cefr === 'B1' ? 20 : cefr === 'A2' ? 10 : 0) + Math.floor(floor / 5);
  return { floor, tower, guardian, items, title, baseExp };
}

export function nextOpenFloor(cleared: number[]): number {
  for (let f = 1; f <= TOWER_FLOORS; f++) if (!cleared.includes(f)) return f;
  return TOWER_FLOORS;
}

export function isFloorUnlocked(floor: number, cleared: number[]): boolean {
  return floor === 1 || cleared.includes(floor - 1) || cleared.includes(floor);
}
