import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { SPECIES_EMOJI } from '@/components/pet';
import { Button, Screen, Txt } from '@/components/ui';
import { useApp } from '@/data/store';
import type { PetSpecies } from '@/game/types';
import { useT } from '@/i18n';
import { fonts, radius, space, useColors } from '@/theme';

const SPECIES: PetSpecies[] = ['gato', 'perro', 'conejo', 'zorro'];

export default function PetChoice() {
  const { t } = useT();
  const c = useColors();
  const draft = useApp((s) => s.draft);
  const setDraft = useApp((s) => s.setDraft);
  const createCouple = useApp((s) => s.createCouple);
  const [species, setSpecies] = useState<PetSpecies>(draft.species);

  return (
    <Screen edges={['top', 'bottom']}>
      <Button variant="ghost" title={`← ${t.common.back}`} onPress={() => router.back()} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />
      <Txt variant="title">{t.pet.title}</Txt>
      <Txt variant="muted">{t.pet.subtitle}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md, justifyContent: 'center' }}>
        {SPECIES.map((s) => {
          const selected = s === species;
          return (
            <Pressable
              key={s}
              onPress={() => setSpecies(s)}
              style={{
                width: '45%',
                aspectRatio: 1,
                borderRadius: radius.lg,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: selected ? c.primarySoft : c.surface,
                borderWidth: 2.5,
                borderColor: selected ? c.primary : c.border,
              }}>
              <Text style={{ fontSize: 64 }}>{SPECIES_EMOJI[s]}</Text>
              <Text style={{ fontFamily: fonts.title, fontSize: 18, color: c.text }}>{t.pet.species[s]}</Text>
            </Pressable>
          );
        })}
      </View>
      <Button
        title={t.common.continue}
        onPress={async () => {
          setDraft({ species });
          try {
            await createCouple();
            // La navegación a /invite la hace el layout al existir la pareja.
          } catch (e) {
            Alert.alert('Ups', String((e as Error).message));
          }
        }}
      />
    </Screen>
  );
}
