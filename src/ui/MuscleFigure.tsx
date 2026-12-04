import { memo, useId } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';
import type { Category } from '../lib/types';
import { ARM_BODY_INDEXES, ARM_MUSCLES, BACK, FRONT, type FigureView, type MuscleRegion } from './muscleShapes';
import { colors, radius } from './theme';

/*
 * 앱 전용 근육 그림 (모양 데이터: muscleShapes.ts).
 * 회색 조각상 같은 몸에 운동 부위를 빨간색(주동근), 옅은 빨강(보조근)으로 표시한다.
 */

type Crop = 'upper' | 'legs' | 'full';
type FigureSpec = { view: 'front' | 'back'; primary: MuscleRegion[]; secondary?: MuscleRegion[]; crop: Crop };

/** 부위(카테고리) 단위 그림: 부위 요약·통계 등 */
const CATEGORY_VIEW: Record<Category, FigureSpec> = {
  가슴: { view: 'front', primary: ['pecs'], crop: 'upper' },
  등: { view: 'back', primary: ['lats', 'upperBack', 'traps', 'lowerBack'], crop: 'upper' },
  하체: { view: 'front', primary: ['quads', 'adductors'], secondary: ['shins', 'calves'], crop: 'legs' },
  어깨: { view: 'front', primary: ['delts'], secondary: ['traps'], crop: 'upper' },
  팔: { view: 'front', primary: ['biceps', 'forearms'], crop: 'upper' },
  코어: { view: 'front', primary: ['upperAbs', 'lowerAbs', 'obliques'], crop: 'upper' },
  기타: { view: 'front', primary: [], crop: 'full' },
};

/** 기본 종목별 그림: 그 종목이 주로 쓰는 근육 (defaults.ts의 preset 순서) */
const EXERCISE_VIEW: Record<string, FigureSpec> = {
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

const VIEWBOX: Record<Crop, string> = {
  upper: '10 0 80 104',
  legs: '20 94 60 106',
  full: '0 0 100 200',
};

// 왼쪽 절반을 중심선(x=50) 기준으로 뒤집어 오른쪽 절반을 만든다
const MIRROR = 'translate(100, 0) scale(-1, 1)';

const OUTLINE = '#8F8F8F';
const MUSCLE_LINE = '#9A9A9A';
const DETAIL = 'rgba(40,40,40,0.28)';
const DETAIL_ON_HOT = 'rgba(255,255,255,0.35)';
const HOT_LINE = '#9E1F17';

/*
 * 그라데이션 id는 그림마다 달라야 한다. 웹에서는 같은 id가 여러 개면 문서의 첫 번째를 쓰는데,
 * 그것이 숨겨진(뒤에 깔린) 화면 안에 있으면 채우기가 그려지지 않는다.
 */
type GradientIds = { body: string; muscle: string; hot: string; warm: string };

type Level = 'primary' | 'secondary' | 'none';

function Half({
  view,
  level,
  ids,
  hideArms,
}: {
  view: FigureView;
  level: (name: string) => Level;
  ids: GradientIds;
  hideArms: boolean;
}) {
  const show = (name: string) => !hideArms || !ARM_MUSCLES.has(name as MuscleRegion);
  return (
    <>
      {view.body.map((d, i) =>
        hideArms && ARM_BODY_INDEXES.has(i) ? null : (
          <Path key={`b${i}`} d={d} fill={`url(#${ids.body})`} stroke={OUTLINE} strokeWidth={0.5} strokeLinejoin="round" />
        ),
      )}
      {Object.entries(view.muscles).map(([name, ds]) => {
        if (!show(name)) return null;
        const lv = level(name);
        const fill = lv === 'primary' ? ids.hot : lv === 'secondary' ? ids.warm : ids.muscle;
        return ds!.map((d, i) => (
          <Path
            key={`${name}${i}`}
            d={d}
            fill={`url(#${fill})`}
            stroke={lv === 'none' ? MUSCLE_LINE : HOT_LINE}
            strokeWidth={0.45}
            strokeLinejoin="round"
          />
        ));
      })}
      {Object.entries(view.details).map(([name, ds]) =>
        !show(name)
          ? null
          : ds!.map((d, i) => (
              <Path
                key={`d${name}${i}`}
                d={d}
                fill="none"
                stroke={level(name) === 'none' ? DETAIL : DETAIL_ON_HOT}
                strokeWidth={0.45}
                strokeLinecap="round"
              />
            )),
      )}
    </>
  );
}

type Props = {
  category: Category;
  /** 기본 종목이면 그 종목이 쓰는 근육을 표시 (없으면 부위 기준) */
  exerciseId?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
  /** 배경 타일 없이 그림만 */
  bare?: boolean;
};

export const MuscleFigure = memo(function MuscleFigure({ category, exerciseId, size = 48, style, bare }: Props) {
  const spec = (exerciseId && EXERCISE_VIEW[exerciseId]) || CATEGORY_VIEW[category];
  const shapes = spec.view === 'front' ? FRONT : BACK;
  const primary = new Set<string>(spec.primary);
  const secondary = new Set<string>(spec.secondary ?? []);
  const level = (name: string): Level => (primary.has(name) ? 'primary' : secondary.has(name) ? 'secondary' : 'none');
  const inner = size * (bare ? 1 : 0.92);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ids: GradientIds = { body: `mfB${uid}`, muscle: `mfM${uid}`, hot: `mfH${uid}`, warm: `mfW${uid}` };
  const hideArms = spec.crop === 'legs';

  return (
    <View
      accessibilityLabel={`${category} 부위`}
      style={[
        !bare && { width: size, height: size, borderRadius: radius.md, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
        { alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
    >
      <Svg width={inner} height={inner} viewBox={VIEWBOX[spec.crop]}>
        <Defs>
          {/* 조각상 같은 은회색: 위가 밝고 아래·바깥이 어둡게 */}
          <LinearGradient id={ids.body} x1="0" y1="0" x2="0.6" y2="1">
            <Stop offset="0" stopColor="#F7F7F7" />
            <Stop offset="1" stopColor="#B4B4B4" />
          </LinearGradient>
          <LinearGradient id={ids.muscle} x1="0.2" y1="0" x2="0.8" y2="1">
            <Stop offset="0" stopColor="#FAFAFA" />
            <Stop offset="0.55" stopColor="#D2D2D2" />
            <Stop offset="1" stopColor="#A3A3A3" />
          </LinearGradient>
          <LinearGradient id={ids.hot} x1="0.2" y1="0" x2="0.8" y2="1">
            <Stop offset="0" stopColor="#F2786A" />
            <Stop offset="1" stopColor="#C9281C" />
          </LinearGradient>
          <LinearGradient id={ids.warm} x1="0.2" y1="0" x2="0.8" y2="1">
            <Stop offset="0" stopColor="#F9D0CA" />
            <Stop offset="1" stopColor="#EE958A" />
          </LinearGradient>
        </Defs>
        {shapes.center.map((d, i) => (
          <Path key={`c${i}`} d={d} fill={`url(#${ids.body})`} stroke={OUTLINE} strokeWidth={0.5} />
        ))}
        <G>
          <Half view={shapes} level={level} ids={ids} hideArms={hideArms} />
        </G>
        <G transform={MIRROR}>
          <Half view={shapes} level={level} ids={ids} hideArms={hideArms} />
        </G>
      </Svg>
    </View>
  );
});
