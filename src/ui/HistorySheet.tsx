import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDateLong } from '../lib/date';
import { formatNumber, formatSet, type HistoryPoint } from '../lib/stats';
import { BottomSheet } from './BottomSheet';
import { Empty } from './components';
import { colors, radius, space } from './theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  name: string;
  /** 최신순 */
  points: HistoryPoint[];
  onPick: (point: HistoryPoint) => void;
};

/** 종목의 날짜별 이전 기록. 누르면 그 기록(세트 수·무게·횟수)을 지금 운동에 반영 */
export function HistorySheet({ visible, onClose, name, points, onPick }: Props) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={`${name} 이전 기록`}>
      <Text style={styles.hint}>날짜를 누르면 그날의 세트·무게·횟수로 바꿔요. 완료한 세트는 그대로 둡니다.</Text>
      {points.length === 0 ? (
        <Empty icon="time-outline" title="이전 기록이 없어요" />
      ) : (
        <View style={styles.list}>
          {points.map((p) => (
            <Pressable
              key={p.workoutId}
              onPress={() => {
                onPick(p);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel={`${formatDateLong(p.date)} 기록 불러오기, ${p.sets.length}세트`}
              style={({ pressed }) => [styles.item, pressed && { backgroundColor: colors.accent }]}
            >
              <View style={styles.head}>
                <Text style={styles.date}>{formatDateLong(p.date)}</Text>
                <Text style={styles.meta}>
                  {p.sets.length}세트{p.maxWeight > 0 ? ` · 볼륨 ${formatNumber(p.volume)}kg` : ''}
                </Text>
              </View>
              <View style={styles.sets}>
                {p.sets.map((s, i) => (
                  <Text key={i} style={styles.set}>
                    {formatSet(s, 'kg')}
                  </Text>
                ))}
              </View>
              <View style={styles.apply}>
                <Ionicons name="arrow-down-circle-outline" size={16} color={colors.text} />
                <Text style={styles.applyText}>이 기록 불러오기</Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  hint: { color: colors.textMuted, fontSize: 13, lineHeight: 19, paddingHorizontal: space.xl, marginBottom: space.md },
  list: { paddingHorizontal: space.lg, gap: space.sm, paddingBottom: space.md },
  item: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: space.md, gap: 8 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
  date: { color: colors.text, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.textMuted, fontSize: 12, fontVariant: ['tabular-nums'] },
  sets: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  set: {
    color: colors.text,
    backgroundColor: colors.accent,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
    overflow: 'hidden',
    fontVariant: ['tabular-nums'],
  },
  apply: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end' },
  applyText: { color: colors.text, fontSize: 12, fontWeight: '700' },
});
