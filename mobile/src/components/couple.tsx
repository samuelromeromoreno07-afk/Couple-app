import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { moodMeta } from '@/content/moods';
import type { MoodKey } from '@/game/types';
import { BLOCK_TEXT, fonts, useColors } from '@/theme';

/** Avatar redondo con la inicial y el ánimo de hoy en una burbuja (como Couple Joy). */
export function Avatar({ name, mood, tone, size = 56 }: { name: string; mood?: MoodKey; tone: 'primary' | 'lavender'; size?: number }) {
  const c = useColors();
  const bg = tone === 'primary' ? c.coral : c.lilac;
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: c.border,
        }}>
        <Text style={{ fontFamily: fonts.titleBold, fontSize: size * 0.42, color: BLOCK_TEXT }}>{(name || '?').slice(0, 1).toUpperCase()}</Text>
      </View>
      {mood ? (
        <View
          style={{
            position: 'absolute',
            right: -4,
            bottom: -4,
            width: size * 0.48,
            height: size * 0.48,
            borderRadius: size,
            backgroundColor: c.surface,
            borderWidth: 1,
            borderColor: c.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text style={{ fontSize: size * 0.26 }}>{moodMeta(mood).emoji}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Dibujo guardado como trazos SVG en un lienzo de 300×300. */
export function DoodleView({ paths, color, size = 160 }: { paths: string; color: string; size?: number }) {
  const c = useColors();
  return (
    <View style={{ width: size, height: size, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: c.border, overflow: 'hidden' }}>
      <Svg width={size} height={size} viewBox="0 0 300 300">
        <Path d={paths} stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </View>
  );
}

/** Tarro de ánimos: una bolita de color por cada ánimo, apiladas desde el fondo (como Widgetable). */
export function MoodJar({ moods, height = 150 }: { moods: MoodKey[]; height?: number }) {
  const c = useColors();
  const bead = 18;
  return (
    <View style={{ alignItems: 'center' }}>
      {/* Tapa */}
      <View style={{ width: height * 0.55, height: 12, borderRadius: 6, backgroundColor: c.ink }} />
      <View
        style={{
          width: height * 0.8,
          height,
          borderRadius: 28,
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          borderWidth: 1,
          borderColor: c.border,
          backgroundColor: c.background,
          padding: 8,
          flexDirection: 'row',
          flexWrap: 'wrap-reverse',
          alignContent: 'flex-start',
          gap: 3,
          overflow: 'hidden',
        }}>
        {moods.slice(-40).map((m, i) => (
          <View key={i} style={{ width: bead, height: bead, borderRadius: bead / 2, backgroundColor: moodMeta(m).color, borderWidth: 1, borderColor: 'rgba(42,15,31,0.12)' }} />
        ))}
      </View>
    </View>
  );
}
