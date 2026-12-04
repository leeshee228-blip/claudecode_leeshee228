import { memo, useId } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';
import type { Category } from '../lib/types';
import { ARM_BODY_INDEXES, ARM_MUSCLES, BACK, FRONT, type FigureView, type MuscleRegion } from './muscleShapes';
import { CATEGORY_VIEW, EXERCISE_VIEW, type Crop } from './muscleTargets';
import { colors, radius } from './theme';

/*
 * 앱 전용 근육 그림 (모양 데이터: muscleShapes.ts).
 * 회색 조각상 같은 몸에 운동 부위를 빨간색(주동근), 옅은 빨강(보조근)으로 표시한다.
 */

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
