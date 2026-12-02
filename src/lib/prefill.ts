import { DEFAULT_SETS, defaultRepsFor } from './defaults';
import { uid } from './id';
import type { Category, SetEntry } from './types';

/** 기록된 세트를 새 세트로 복사 (완료·RPE·메모는 비움) */
function copySet(s: { weight: number; reps: number }): SetEntry {
  return { id: uid(), weight: s.weight, reps: s.reps, done: false };
}

/**
 * 종목을 운동에 추가할 때의 세트 목록.
 * 지난 기록이 있으면 그 세트 수·무게·횟수를 그대로, 없으면 기본 세트 수와 기본 횟수로 채운다.
 */
export function initialSetsFor(exerciseId: string, category: Category | undefined, lastSets: SetEntry[] | null): SetEntry[] {
  if (lastSets && lastSets.length > 0) return lastSets.map(copySet);
  const reps = defaultRepsFor(exerciseId, category);
  return Array.from({ length: DEFAULT_SETS }, () => copySet({ weight: 0, reps }));
}

/**
 * 새 세트 하나의 값: 바로 앞 세트 → 지난 기록의 같은 순번 세트 → 기본 횟수 순으로 채운다.
 */
export function nextSetFor(
  exerciseId: string,
  category: Category | undefined,
  current: SetEntry[],
  lastSets: SetEntry[] | null,
): SetEntry {
  const base = current[current.length - 1] ?? lastSets?.[current.length];
  return copySet(base ?? { weight: 0, reps: defaultRepsFor(exerciseId, category) });
}

/**
 * 이전 날짜의 기록을 지금 종목에 반영한다.
 * 세트 수·무게·횟수를 그 기록대로 바꾸되, 이미 완료 체크한 세트는 그대로 둔다.
 */
export function applyHistorySets(current: SetEntry[], history: { weight: number; reps: number }[]): SetEntry[] {
  const next = history.map((h, i) => (current[i]?.done ? current[i] : copySet(h)));
  // 기록보다 많이 완료한 세트가 있으면 지우지 않고 뒤에 남긴다
  for (let i = history.length; i < current.length; i++) if (current[i].done) next.push(current[i]);
  return next;
}
