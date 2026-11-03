import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { petStage } from '@/game/rules';
import type { Pet, PetSpecies, PetStage } from '@/game/types';

/**
 * Mascota provisional con emojis. Se sustituirá por las ilustraciones propias
 * (una por especie y etapa) cuando estén encargadas.
 */
export const SPECIES_EMOJI: Record<PetSpecies, string> = { gato: '🐱', perro: '🐶', conejo: '🐰', zorro: '🦊' };

const STAGE_SCALE: Record<PetStage, number> = {
  huevo: 0.9,
  cria: 0.62,
  pequena: 0.72,
  joven: 0.84,
  adulta: 0.95,
  leyenda: 1.05,
};

export type PetMood = 'happy' | 'ok' | 'hungry' | 'sad';

export function petMood(pet: Pet): PetMood {
  const avg = (pet.carino + pet.conversacion + pet.diversion) / 3;
  if (pet.carino < 25 && avg >= 25) return 'hungry';
  if (avg >= 60) return 'happy';
  if (avg >= 30) return 'ok';
  return 'sad';
}

const MOOD_BUBBLE: Record<PetMood, string> = { happy: '💖', ok: '🙂', hungry: '🍪', sad: '💧' };

export function PetView({
  pet,
  egg,
  size = 160,
  /** Cambia este valor para que la mascota salte (p. ej. al recibir una nota). */
  bounceKey,
}: {
  pet: Pet | null;
  egg?: boolean;
  size?: number;
  bounceKey?: string | number | null;
}) {
  const stage: PetStage = egg || !pet ? 'huevo' : petStage(pet.xp);
  const y = useSharedValue(0);
  const s = useSharedValue(1);
  const wobble = useSharedValue(0);

  // Respiración suave
  useEffect(() => {
    s.value = withRepeat(withSequence(withTiming(1.04, { duration: 1400 }), withTiming(1, { duration: 1400 })), -1);
    if (stage === 'huevo') {
      wobble.value = withRepeat(
        withSequence(withTiming(-6, { duration: 180 }), withTiming(6, { duration: 360 }), withTiming(0, { duration: 180 }), withTiming(0, { duration: 1600 })),
        -1,
      );
    } else wobble.value = 0;
  }, [stage, s, wobble]);

  // Salto al recibir algo
  useEffect(() => {
    if (bounceKey === undefined || bounceKey === null) return;
    y.value = withSequence(withTiming(-28, { duration: 160 }), withSpring(0, { damping: 6, stiffness: 180 }));
  }, [bounceKey, y]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: s.value }, { rotate: `${wobble.value}deg` }],
  }));

  const emoji = stage === 'huevo' ? '🥚' : SPECIES_EMOJI[pet!.species];
  const mood = pet && stage !== 'huevo' ? petMood(pet) : null;
  const fontSize = size * STAGE_SCALE[stage];

  return (
    <View style={{ width: size * 1.3, height: size * 1.15, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Animated.View style={[{ alignItems: 'center' }, style]}>
        {stage === 'leyenda' ? <Text style={{ fontSize: fontSize * 0.35, marginBottom: -fontSize * 0.15 }}>👑</Text> : null}
        <Text style={{ fontSize, lineHeight: fontSize * 1.15 }}>{emoji}</Text>
      </Animated.View>
      {/* Sombra */}
      <View style={{ width: fontSize * 0.7, height: 10, borderRadius: 10, backgroundColor: 'rgba(91,70,54,0.12)', marginTop: -6 }} />
      {mood ? (
        <View style={{ position: 'absolute', top: size * 0.05, right: size * 0.08 }}>
          <Text style={{ fontSize: size * 0.18 }}>{MOOD_BUBBLE[mood]}</Text>
        </View>
      ) : null}
    </View>
  );
}
