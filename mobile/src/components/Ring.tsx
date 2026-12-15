import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import type { Theme } from '@/lib/theme';

/** The LayGo circle: the ring fills with the share of the layover spent in town. */
export function Ring({ p, big, small, size = 112, C, color }: { p: number; big: string; small: string; size?: number; C: Theme; color?: string }) {
  const r = size / 2 - 6, len = 2 * Math.PI * r, f = Math.max(0.02, Math.min(1, p));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.line} strokeWidth={5} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color || C.ink} strokeWidth={5} fill="none" strokeLinecap="round"
          strokeDasharray={`${len * f} ${len}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: C.ink, fontSize: size * 0.17, fontWeight: '700' }}>{big}</Text>
        <Text style={{ color: C.mute, fontSize: Math.max(11, size * 0.1) }}>{small}</Text>
      </View>
    </View>
  );
}
