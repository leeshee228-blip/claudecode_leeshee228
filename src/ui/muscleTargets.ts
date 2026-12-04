import type { Category } from '../lib/types';
import type { MuscleRegion } from './muscleShapes';

/*
 * 종목·부위별로 강조할 근육 (그림 그리기와 무관한 순수 데이터).
 * 근육 그림 컴포넌트, 사진 샘플 생성 스크립트가 함께 쓴다.
 */

export type Crop = 'upper' | 'legs' | 'full';
export type FigureSpec = { view: 'front' | 'back'; primary: MuscleRegion[]; secondary?: MuscleRegion[]; crop: Crop };

/** 부위(카테고리) 단위 그림: 부위 요약·통계 등 */
export const CATEGORY_VIEW: Record<Category, FigureSpec> = {
  가슴: { view: 'front', primary: ['pecs'], crop: 'upper' },
  등: { view: 'back', primary: ['lats', 'upperBack', 'traps', 'lowerBack'], crop: 'upper' },
  하체: { view: 'front', primary: ['quads', 'adductors'], secondary: ['shins', 'calves'], crop: 'legs' },
  어깨: { view: 'front', primary: ['delts'], secondary: ['traps'], crop: 'upper' },
  팔: { view: 'front', primary: ['biceps', 'forearms'], crop: 'upper' },
  코어: { view: 'front', primary: ['upperAbs', 'lowerAbs', 'obliques'], crop: 'upper' },
  기타: { view: 'front', primary: [], crop: 'full' },
};

/** 기본 종목별 그림: 그 종목이 주로 쓰는 근육 (defaults.ts의 preset 순서) */
export const EXERCISE_VIEW: Record<string, FigureSpec> = {
  'preset-1': { view: 'front', primary: ['pecs'], secondary: ['delts'], crop: 'upper' }, // 벤치프레스
  'preset-2': { view: 'front', primary: ['pecs', 'delts'], crop: 'upper' }, // 인클라인 벤치프레스
  'preset-3': { view: 'front', primary: ['pecs'], secondary: ['delts'], crop: 'upper' }, // 덤벨 프레스
  'preset-4': { view: 'front', primary: ['pecs'], crop: 'upper' }, // 체스트 플라이
  'preset-5': { view: 'front', primary: ['pecs'], secondary: ['delts', 'upperAbs'], crop: 'upper' }, // 딥스
  'preset-6': { view: 'back', primary: ['lowerBack', 'glutes', 'hamstrings'], secondary: ['traps', 'lats', 'forearms'], crop: 'full' }, // 데드리프트
  'preset-7': { view: 'back', primary: ['lats', 'upperBack'], secondary: ['traps', 'delts', 'lowerBack'], crop: 'upper' }, // 바벨 로우
  'preset-8': { view: 'back', primary: ['lats'], secondary: ['upperBack', 'forearms'], crop: 'upper' }, // 풀업
  'preset-9': { view: 'back', primary: ['lats'], secondary: ['upperBack'], crop: 'upper' }, // 랫 풀다운
  'preset-10': { view: 'back', primary: ['upperBack', 'lats'], secondary: ['traps', 'delts'], crop: 'upper' }, // 시티드 케이블 로우
  'preset-11': { view: 'front', primary: ['quads'], secondary: ['adductors'], crop: 'legs' }, // 스쿼트
  'preset-12': { view: 'front', primary: ['quads'], secondary: ['adductors'], crop: 'legs' }, // 레그 프레스
  'preset-13': { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['lowerBack'], crop: 'legs' }, // 루마니안 데드리프트
  'preset-14': { view: 'front', primary: ['quads'], secondary: ['adductors', 'calves'], crop: 'legs' }, // 런지
  'preset-15': { view: 'front', primary: ['quads'], crop: 'legs' }, // 레그 익스텐션
  'preset-16': { view: 'back', primary: ['hamstrings'], secondary: ['calves'], crop: 'legs' }, // 레그 컬
  'preset-17': { view: 'back', primary: ['calves'], crop: 'legs' }, // 카프 레이즈
  'preset-18': { view: 'front', primary: ['delts'], secondary: ['traps', 'pecs'], crop: 'upper' }, // 오버헤드 프레스
  'preset-19': { view: 'front', primary: ['delts'], secondary: ['traps'], crop: 'upper' }, // 덤벨 숄더 프레스
  'preset-20': { view: 'front', primary: ['delts'], crop: 'upper' }, // 사이드 레터럴 레이즈
  'preset-21': { view: 'back', primary: ['delts', 'upperBack'], secondary: ['traps'], crop: 'upper' }, // 페이스 풀
  'preset-22': { view: 'front', primary: ['biceps'], secondary: ['forearms'], crop: 'upper' }, // 바벨 컬
  'preset-23': { view: 'front', primary: ['biceps'], secondary: ['forearms'], crop: 'upper' }, // 덤벨 컬
  'preset-24': { view: 'front', primary: ['forearms', 'biceps'], crop: 'upper' }, // 해머 컬
  'preset-25': { view: 'back', primary: ['triceps'], crop: 'upper' }, // 트라이셉스 푸시다운
  'preset-26': { view: 'back', primary: ['triceps'], crop: 'upper' }, // 라잉 트라이셉스 익스텐션
  'preset-27': { view: 'front', primary: ['upperAbs', 'lowerAbs'], secondary: ['obliques'], crop: 'upper' }, // 플랭크
  'preset-28': { view: 'front', primary: ['upperAbs'], secondary: ['lowerAbs'], crop: 'upper' }, // 크런치
  'preset-29': { view: 'front', primary: ['lowerAbs'], secondary: ['obliques'], crop: 'upper' }, // 행잉 레그 레이즈
};

/** 근육 이름 (사진 가이드 등 화면 표시용) */
export const MUSCLE_LABEL: Record<MuscleRegion, string> = {
  traps: '승모근',
  delts: '삼각근(어깨)',
  pecs: '대흉근(가슴)',
  upperAbs: '윗배(복직근 상부)',
  lowerAbs: '아랫배(복직근 하부)',
  obliques: '복사근(옆구리)',
  biceps: '이두근',
  triceps: '삼두근',
  forearms: '전완근',
  quads: '대퇴사두근(허벅지 앞)',
  adductors: '내전근(허벅지 안쪽)',
  shins: '정강이',
  calves: '종아리',
  lats: '광배근',
  upperBack: '등 상부(능형근·극하근)',
  lowerBack: '척추기립근(허리)',
  glutes: '둔근(엉덩이)',
  hamstrings: '햄스트링(허벅지 뒤)',
};
