import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/icons';
import { PetArt } from '@/components/pet-art';
import { Button, IconButton, Screen, Txt } from '@/components/ui';
import { useApp } from '@/data/store';
import type { PetSpecies } from '@/game/types';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, space, stroke, useColors } from '@/theme';

const SPECIES: { id: PetSpecies; tone: 'coral' | 'lilac' | 'butter' | 'mint' }[] = [
  { id: 'zorro', tone: 'coral' },
  { id: 'gato', tone: 'lilac' },
  { id: 'perro', tone: 'butter' },
  { id: 'conejo', tone: 'mint' },
];

export default function PetChoice() {
  const { t } = useT();
  const c = useColors();
  const draft = useApp((s) => s.draft);
  const setDraft = useApp((s) => s.setDraft);
  const createCouple = useApp((s) => s.createCouple);
  const [species, setSpecies] = useState<PetSpecies>(draft.species);

  return (
    <Screen edges={['top', 'bottom']} contentStyle={{ paddingBottom: space.lg }}>
      <IconButton label={t.common.back} icon={<Icon name="back" color={c.text} />} onPress={() => router.back()} />
      <Txt variant="title">{t.pet.title}</Txt>
      <Txt variant="muted">{t.pet.subtitle}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {SPECIES.map(({ id, tone }) => {
          const selected = id === species;
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setSpecies(id)}
              style={{
                width: '47.9%',
                aspectRatio: 0.9,
                borderRadius: 28,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: selected ? c[tone] : c.surface,
                borderWidth: stroke.line,
                borderBottomWidth: selected ? stroke.line : stroke.lift,
                borderColor: c.border,
                transform: [{ translateY: selected ? 3 : 0 }],
              }}>
              <PetArt species={id} mood="happy" size={120} />
              <Text style={{ fontFamily: fonts.titleBold, fontSize: 18, color: selected ? BLOCK_TEXT : c.text }}>{t.pet.species[id]}</Text>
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
          } catch (e) {
            Alert.alert('Ups', String((e as Error).message));
          }
        }}
      />
    </Screen>
  );
}
