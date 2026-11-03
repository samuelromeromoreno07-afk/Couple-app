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

import { itemById } from '@/game/catalog';
import { petStage } from '@/game/rules';
import type { Pet, PetStage } from '@/game/types';

import { EggArt, PetArt } from './pet-art';

const STAGE_SCALE: Record<PetStage, number> = {
  huevo: 0.95,
  cria: 0.72,
  pequena: 0.8,
  joven: 0.88,
  adulta: 0.96,
  leyenda: 1.04,
};

export type PetMood = 'happy' | 'ok' | 'hungry' | 'sad';

export function petMood(pet: Pet): PetMood {
  const avg = (pet.carino + pet.conversacion + pet.diversion) / 3;
  if (pet.carino < 25 && avg >= 25) return 'hungry';
  if (avg >= 60) return 'happy';
  if (avg >= 30) return 'ok';
  return 'sad';
}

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

  // Respiración suave; el huevo se tambalea de vez en cuando
  useEffect(() => {
    s.value = withRepeat(withSequence(withTiming(1.035, { duration: 1400 }), withTiming(1, { duration: 1400 })), -1);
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
    y.value = withSequence(withTiming(-26, { duration: 160 }), withSpring(0, { damping: 6, stiffness: 180 }));
  }, [bounceKey, y]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: s.value }, { rotate: `${wobble.value}deg` }],
  }));

  const art = size * STAGE_SCALE[stage];

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Animated.View style={[{ alignItems: 'center' }, style]}>
        {stage === 'huevo' || !pet ? (
          <EggArt size={art} />
        ) : (
          <View>
            <PetArt species={pet.species} mood={petMood(pet)} size={art} />
            <Accessories wearing={pet.wearing ?? {}} size={art} legend={stage === 'leyenda'} />
          </View>
        )}
      </Animated.View>
    </View>
  );
}

/** Accesorios superpuestos (provisional: los objetos aún son emojis). */
function Accessories({ wearing, size, legend }: { wearing: Pet['wearing']; size: number; legend: boolean }) {
  const head = (wearing.cabeza && itemById(wearing.cabeza)?.emoji) || (legend ? '👑' : null);
  const face = wearing.cara && itemById(wearing.cara)?.emoji;
  const neck = wearing.cuello && itemById(wearing.cuello)?.emoji;
  const box = { position: 'absolute' as const, left: 0, right: 0, alignItems: 'center' as const };
  return (
    <>
      {head ? (
        <View style={[box, { top: -size * 0.06 }]} pointerEvents="none">
          <Text style={{ fontSize: size * 0.24 }}>{head}</Text>
        </View>
      ) : null}
      {face ? (
        <View style={[box, { top: size * 0.33 }]} pointerEvents="none">
          <Text style={{ fontSize: size * 0.26 }}>{face}</Text>
        </View>
      ) : null}
      {neck ? (
        <View style={[box, { top: size * 0.62 }]} pointerEvents="none">
          <Text style={{ fontSize: size * 0.18 }}>{neck}</Text>
        </View>
      ) : null}
    </>
  );
}
