import { Text, View } from 'react-native';

import { itemById } from '@/game/catalog';
import type { Pet } from '@/game/types';
import { BLOCK_TEXT, fonts, radius, softShadow, stroke, useColors } from '@/theme';

import { PetView } from './pet';

/**
 * La habitación de la mascota como un diorama: pared, ventana (de día o de
 * noche según la hora), estante con los objetos que habéis colocado, suelo y
 * alfombra. La mascota "habla" con un bocadillo.
 */
export function Room({
  pet,
  items,
  bubble,
  name,
  stageLabel,
  stageProgress,
  bounceKey,
  height = 300,
}: {
  pet: Pet;
  items: string[];
  bubble?: string | null;
  name: string;
  stageLabel: string;
  stageProgress: number;
  bounceKey?: string | null;
  height?: number;
}) {
  const c = useColors();
  const hour = new Date().getHours();
  const night = hour >= 21 || hour < 7;
  const shelf = items.slice(0, 3);
  const floor = items.slice(3, 6);
  const bars: { key: 'carino' | 'conversacion' | 'diversion'; color: string }[] = [
    { key: 'carino', color: c.coral },
    { key: 'conversacion', color: c.lilacDeep },
    { key: 'diversion', color: c.mintDeep },
  ];
  const line = { borderWidth: stroke.line, borderColor: 'rgba(42,15,31,0.12)' };

  return (
    <View style={{ height, borderRadius: radius.lg, ...softShadow, backgroundColor: c.wall }}>
    <View style={{ flex: 1, borderRadius: radius.lg, overflow: 'hidden' }}>
      {/* Ventana */}
      <View
        style={{
          position: 'absolute',
          left: 22,
          top: 22,
          width: 84,
          height: 96,
          borderTopLeftRadius: 42,
          borderTopRightRadius: 42,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
          backgroundColor: night ? '#3A2A55' : '#DCE9F5',
          ...line,
          overflow: 'hidden',
        }}>
        <View style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1.5, backgroundColor: 'rgba(42,15,31,0.22)' }} />
        <View style={{ position: 'absolute', top: '52%', left: 0, right: 0, height: 1.5, backgroundColor: 'rgba(42,15,31,0.22)' }} />
        <View style={{ position: 'absolute', right: 10, top: 12, width: 18, height: 18, borderRadius: 9, backgroundColor: night ? '#FFF6F0' : '#F2C46D' }} />
      </View>

      {/* Estante */}
      <View style={{ position: 'absolute', right: 20, top: 74, width: 140, height: 9, borderRadius: 5, backgroundColor: '#DDA97A', ...line, borderWidth: 1 }} />
      <View style={{ position: 'absolute', right: 26, top: 30, width: 128, flexDirection: 'row', justifyContent: 'space-around' }}>
        {shelf.map((id) => (
          <Text key={id} style={{ fontSize: 30 }}>
            {itemById(id)?.emoji}
          </Text>
        ))}
      </View>

      {/* Suelo, alfombra y objetos del suelo */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * 0.3, backgroundColor: c.wood, borderTopWidth: stroke.line, borderColor: 'rgba(42,15,31,0.12)' }} />
      <View style={{ position: 'absolute', left: '58%', marginLeft: -100, bottom: height * 0.07, width: 200, height: 44, borderRadius: 100, backgroundColor: c.rug, ...line }} />
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: height * 0.18, flexDirection: 'row', justifyContent: 'space-between' }}>
        {floor.map((id) => (
          <Text key={id} style={{ fontSize: 30 }}>
            {itemById(id)?.emoji}
          </Text>
        ))}
      </View>

      {/* Mascota */}
      <View style={{ position: 'absolute', left: '58%', marginLeft: -height * 0.28, bottom: height * 0.09 }}>
        <PetView pet={pet} size={height * 0.56} bounceKey={bounceKey} />
      </View>

      {/* Bocadillo */}
      {bubble ? (
        <View
          style={{
            position: 'absolute',
            left: 124,
            top: 18,
            maxWidth: 150,
            backgroundColor: '#FFFFFF',
            ...line,
            borderRadius: 18,
            borderBottomLeftRadius: 4,
            paddingHorizontal: 12,
            paddingVertical: 8,
          }}>
          <Text style={{ fontFamily: fonts.hand, fontSize: 19, lineHeight: 21, color: BLOCK_TEXT }}>{bubble}</Text>
        </View>
      ) : null}

      {/* Etiqueta con nombre y etapa */}
      <View style={{ position: 'absolute', left: 12, bottom: 12, backgroundColor: '#FFFFFF', ...line, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 6, gap: 4 }}>
        <Text style={{ fontFamily: fonts.titleBold, fontSize: 16, lineHeight: 19, color: BLOCK_TEXT }}>{name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1, color: '#5D4652' }}>{stageLabel.toUpperCase()}</Text>
          <View style={{ width: 40, height: 6, borderRadius: 3, backgroundColor: '#E9DFFF', overflow: 'hidden' }}>
            <View style={{ width: `${Math.round(stageProgress * 100)}%`, height: '100%', backgroundColor: '#A08AF0' }} />
          </View>
        </View>
      </View>

      {/* Barras */}
      <View style={{ position: 'absolute', right: 12, top: 98, gap: 5 }}>
        {bars.map((b) => (
          <View key={b.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: 'rgba(42,15,31,0.12)', borderRadius: radius.pill, paddingVertical: 3, paddingLeft: 6, paddingRight: 8 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: b.color, borderWidth: 1, borderColor: 'rgba(42,15,31,0.12)' }} />
            <View style={{ width: 54, height: 7, borderRadius: 4, backgroundColor: '#F1E9F7', overflow: 'hidden' }}>
              <View style={{ width: `${Math.round(pet[b.key])}%`, height: '100%', backgroundColor: b.color }} />
            </View>
          </View>
        ))}
      </View>
    </View>
    </View>
  );
}
