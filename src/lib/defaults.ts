import type { AppData, Category, Exercise } from './types';

// [이름, 부위, 기본 반복 횟수] — 기록이 없을 때 횟수 칸을 채우는 값 (플랭크는 초)
const preset: [string, Category, number][] = [
  ['벤치프레스', '가슴', 10],
  ['인클라인 벤치프레스', '가슴', 10],
  ['덤벨 프레스', '가슴', 10],
  ['체스트 플라이', '가슴', 12],
  ['딥스', '가슴', 10],
  ['데드리프트', '등', 8],
  ['바벨 로우', '등', 10],
  ['풀업', '등', 8],
  ['랫 풀다운', '등', 12],
  ['시티드 케이블 로우', '등', 12],
  ['스쿼트', '하체', 10],
  ['레그 프레스', '하체', 12],
  ['루마니안 데드리프트', '하체', 10],
  ['런지', '하체', 12],
  ['레그 익스텐션', '하체', 15],
  ['레그 컬', '하체', 12],
  ['카프 레이즈', '하체', 15],
  ['오버헤드 프레스', '어깨', 8],
  ['덤벨 숄더 프레스', '어깨', 10],
  ['사이드 레터럴 레이즈', '어깨', 15],
  ['페이스 풀', '어깨', 15],
  ['바벨 컬', '팔', 12],
  ['덤벨 컬', '팔', 12],
  ['해머 컬', '팔', 12],
  ['트라이셉스 푸시다운', '팔', 12],
  ['라잉 트라이셉스 익스텐션', '팔', 12],
  ['플랭크', '코어', 30],
  ['크런치', '코어', 20],
  ['행잉 레그 레이즈', '코어', 12],
];

export const DEFAULT_EXERCISES: Exercise[] = preset.map(([name, category], i) => ({
  id: `preset-${i + 1}`,
  name,
  category,
}));

/** 기록이 없는 종목을 추가할 때의 세트 수 */
export const DEFAULT_SETS = 3;

const PRESET_REPS = new Map(preset.map(([, , reps], i) => [`preset-${i + 1}`, reps]));

/** 종목의 기본 반복 횟수. 직접 추가한 종목은 부위 기준(코어 15회, 그 외 10회) */
export function defaultRepsFor(exerciseId: string, category?: Category): number {
  return PRESET_REPS.get(exerciseId) ?? (category === '코어' ? 15 : 10);
}

export function createDefaultData(): AppData {
  return {
    version: 1,
    exercises: DEFAULT_EXERCISES,
    workouts: [],
    routines: [],
    settings: { restSeconds: 90, unit: 'kg' },
  };
}
