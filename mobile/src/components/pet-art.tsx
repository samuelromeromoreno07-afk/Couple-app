import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import type { PetSpecies } from '@/game/types';

import type { PetMood } from './pet';

/**
 * Mascota en vector (provisional hasta tener las ilustraciones encargadas, pero
 * ya con el estilo final: contorno de tinta, colores planos y expresión según
 * su estado). Lienzo 200×200.
 */
const INK = '#2A0F1F';
const CREAM = '#FFF3E6';
const BLUSH = '#FF6F8E';

const PALETTE: Record<PetSpecies, { body: string; dark: string; inner: string }> = {
  zorro: { body: '#EE9B6B', dark: INK, inner: CREAM },
  gato: { body: '#C9C0DD', dark: '#7D73A8', inner: '#FFC9D6' },
  perro: { body: '#DDB088', dark: '#9A6236', inner: CREAM },
  conejo: { body: '#FFFFFF', dark: '#E8DDF2', inner: '#FFC9D6' },
};

export function PetArt({ species, mood, size }: { species: PetSpecies; mood: PetMood; size: number }) {
  const { body, dark, inner } = PALETTE[species];
  const s = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      {/* Cola */}
      {species === 'zorro' && (
        <G>
          <Path {...s} fill={body} d="M138 160 C192 150 198 96 168 82 C176 112 160 134 130 140 Z" />
          <Path {...s} strokeWidth={4} fill={CREAM} d="M168 82 C176 98 174 112 168 120 C160 108 160 94 168 82 Z" />
        </G>
      )}
      {species === 'gato' && <Path {...s} fill="none" strokeWidth={7} stroke={INK} d="M140 168 C178 168 182 130 168 112" />}
      {species === 'gato' && <Path fill="none" strokeWidth={4.5} stroke={body} strokeLinecap="round" d="M140 168 C178 168 182 130 168 112" />}
      {species === 'perro' && <Path {...s} fill={body} d="M140 150 C162 140 170 124 166 110 C156 122 146 132 134 138 Z" />}
      {species === 'conejo' && <Circle {...s} fill={body} cx={146} cy={164} r={14} />}

      {/* Cuerpo */}
      <Ellipse {...s} fill={body} cx={100} cy={152} rx={46} ry={38} />
      <Ellipse fill={species === 'conejo' ? '#FFF0F4' : CREAM} cx={100} cy={160} rx={25} ry={23} />

      {/* Orejas */}
      {(species === 'zorro' || species === 'gato') && (
        <G>
          <Path {...s} fill={body} d={species === 'zorro' ? 'M52 74 L64 18 L96 56 Z' : 'M56 66 L62 26 L90 50 Z'} />
          <Path {...s} fill={body} d={species === 'zorro' ? 'M148 74 L136 18 L104 56 Z' : 'M144 66 L138 26 L110 50 Z'} />
          <Path fill={species === 'zorro' ? INK : inner} d={species === 'zorro' ? 'M64 34 L70 58 L82 52 Z' : 'M64 38 L67 54 L80 48 Z'} />
          <Path fill={species === 'zorro' ? INK : inner} d={species === 'zorro' ? 'M136 34 L130 58 L118 52 Z' : 'M136 38 L133 54 L120 48 Z'} />
        </G>
      )}
      {species === 'conejo' && (
        <G>
          <Ellipse {...s} fill={body} cx={78} cy={34} rx={14} ry={34} />
          <Ellipse {...s} fill={body} cx={122} cy={34} rx={14} ry={34} />
          <Ellipse fill={inner} cx={78} cy={36} rx={6} ry={22} />
          <Ellipse fill={inner} cx={122} cy={36} rx={6} ry={22} />
        </G>
      )}

      {/* Cabeza */}
      <Ellipse {...s} fill={body} cx={100} cy={88} rx={56} ry={46} />
      {species === 'zorro' && <Path fill={CREAM} d="M48 96 Q74 128 100 114 Q126 128 152 96 Q142 134 100 134 Q58 134 48 96 Z" />}
      {species === 'gato' && (
        <G>
          <Path {...s} strokeWidth={4} stroke={dark} d="M90 48 L92 60 M100 46 L100 60 M110 48 L108 60" />
          <Path {...s} strokeWidth={3} d="M40 104 L62 106 M40 114 L62 112 M160 104 L138 106 M160 114 L138 112" />
        </G>
      )}
      {species === 'perro' && <Ellipse fill={CREAM} cx={100} cy={112} rx={30} ry={20} />}
      {species === 'perro' && <Ellipse fill={dark} cx={124} cy={70} rx={14} ry={11} opacity={0.6} />}

      {/* Orejas caídas del perro, por delante de la cabeza */}
      {species === 'perro' && (
        <G>
          <Path {...s} fill={dark} d="M50 62 C30 70 30 110 46 120 C56 110 60 86 66 66 Z" />
          <Path {...s} fill={dark} d="M150 62 C170 70 170 110 154 120 C144 110 140 86 134 66 Z" />
        </G>
      )}

      {/* Cara según el estado */}
      <Face mood={mood} />
      <Ellipse fill={BLUSH} opacity={mood === 'sad' ? 0.25 : 0.55} cx={64} cy={106} rx={9} ry={5} />
      <Ellipse fill={BLUSH} opacity={mood === 'sad' ? 0.25 : 0.55} cx={136} cy={106} rx={9} ry={5} />

      {/* Patas */}
      <Ellipse {...s} fill={body} cx={80} cy={186} rx={13} ry={8} />
      <Ellipse {...s} fill={body} cx={120} cy={186} rx={13} ry={8} />
    </Svg>
  );
}

function Face({ mood }: { mood: PetMood }) {
  const line = { stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' as const, fill: 'none' };
  const nose = <Ellipse fill={INK} cx={100} cy={106} rx={6.5} ry={4.8} />;
  if (mood === 'happy')
    return (
      <G>
        <Path {...line} d="M70 92 Q78 80 86 92" />
        <Path {...line} d="M114 92 Q122 80 130 92" />
        {nose}
        <Path {...line} strokeWidth={4} d="M90 114 Q100 124 110 114" />
      </G>
    );
  if (mood === 'sad')
    return (
      <G>
        <Ellipse fill={INK} cx={78} cy={92} rx={6.5} ry={7.5} />
        <Ellipse fill={INK} cx={122} cy={92} rx={6.5} ry={7.5} />
        <Path {...line} strokeWidth={4} d="M68 78 L86 84 M132 78 L114 84" />
        <Path fill="#6FB7F0" stroke={INK} strokeWidth={2.5} d="M72 104 Q68 112 72 116 Q76 112 72 104 Z" />
        {nose}
        <Path {...line} strokeWidth={4} d="M90 120 Q100 112 110 120" />
      </G>
    );
  // ok y hambre de mimos: ojos abiertos con brillo
  return (
    <G>
      <Ellipse fill={INK} cx={78} cy={90} rx={7.5} ry={9.5} />
      <Ellipse fill={INK} cx={122} cy={90} rx={7.5} ry={9.5} />
      <Circle fill="#FFFFFF" cx={80.5} cy={86} r={2.8} />
      <Circle fill="#FFFFFF" cx={124.5} cy={86} r={2.8} />
      {nose}
      {mood === 'hungry' ? (
        <Ellipse fill={INK} cx={100} cy={120} rx={7} ry={6} />
      ) : (
        <Path {...line} strokeWidth={4} d="M92 116 Q100 121 108 116" />
      )}
    </G>
  );
}

/** Huevo con pintas que espera a que entre la pareja. */
export function EggArt({ size }: { size: number }) {
  return (
    <Svg width={size * 0.8} height={size} viewBox="0 0 160 200">
      <Path d="M80 8 C126 8 152 86 152 128 C152 170 120 194 80 194 C40 194 8 170 8 128 C8 86 34 8 80 8 Z" fill="#FFF6F0" stroke={INK} strokeWidth={3.5} />
      <Circle cx={52} cy={92} r={11} fill="#D9CCF2" stroke={INK} strokeWidth={3.5} />
      <Circle cx={104} cy={70} r={8} fill="#BFE3CF" stroke={INK} strokeWidth={3.5} />
      <Circle cx={110} cy={128} r={13} fill="#D9577F" stroke={INK} strokeWidth={3.5} />
      <Circle cx={62} cy={146} r={7} fill="#F2C46D" stroke={INK} strokeWidth={3.5} />
      <Path d="M58 36 L68 50 L60 58 L72 70" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
