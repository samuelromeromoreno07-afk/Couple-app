import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/icons';
import { Button, IconButton, DateInput, Input, Screen, Txt } from '@/components/ui';
import { useToday } from '@/data/hooks';
import { useApp } from '@/data/store';
import { ageOn, daysBetween } from '@/game/dates';
import { useT } from '@/i18n';
import { space, useColors } from '@/theme';

export default function ProfileStep() {
  const { mode } = useLocalSearchParams<{ mode: 'create' | 'join' }>();
  const { t } = useT();
  const c = useColors();
  const today = useToday();
  const draft = useApp((s) => s.draft);
  const setDraft = useApp((s) => s.setDraft);
  const [name, setName] = useState(draft.name);
  const [birthday, setBirthday] = useState(draft.birthday);
  const [birthdayRaw, setBirthdayRaw] = useState('');
  const [startedOn, setStartedOn] = useState(draft.startedOn);
  const [startedRaw, setStartedRaw] = useState('');
  const [touched, setTouched] = useState(false);

  const creating = mode !== 'join';
  const birthdayError =
    birthdayRaw.length === 10 && !birthday
      ? t.common.invalidDate
      : birthday && ageOn(birthday, today) < 18
        ? t.profile.tooYoung
        : null;
  const startedError =
    startedRaw.length === 10 && !startedOn
      ? t.common.invalidDate
      : startedOn && daysBetween(startedOn, today) < 0
        ? t.profile.futureDate
        : null;
  const valid = name.trim().length > 0 && !!birthday && !birthdayError && (!creating || (!!startedOn && !startedError));

  return (
    <Screen edges={['top', 'bottom']}>
      <IconButton label={t.common.back} icon={<Icon name="back" color={c.text} />} onPress={() => router.back()} />
      <Txt variant="title">{t.profile.title}</Txt>
      <View style={{ gap: space.md }}>
        <Input label={t.profile.name} placeholder={t.profile.namePh} value={name} onChangeText={setName} autoCapitalize="words" maxLength={40} />
        <DateInput
          label={t.profile.birthday}
          placeholder={t.common.datePh}
          value={birthday}
          error={touched || birthdayRaw.length === 10 ? birthdayError : null}
          onChange={(v, raw) => {
            setBirthday(v);
            setBirthdayRaw(raw);
          }}
        />
        {creating ? (
          <View style={{ gap: space.xs }}>
            <DateInput
              label={t.profile.startedOn}
              placeholder={t.common.datePh}
              value={startedOn}
              error={startedError}
              onChange={(v, raw) => {
                setStartedOn(v);
                setStartedRaw(raw);
              }}
            />
            <Txt variant="muted">{t.profile.startedOnHint}</Txt>
          </View>
        ) : null}
      </View>
      <Button
        title={t.common.continue}
        disabled={!valid}
        onPress={() => {
          setTouched(true);
          if (!valid) return;
          setDraft({ name: name.trim(), birthday, startedOn: creating ? startedOn : null });
          router.push(creating ? '/pet-choice' : '/join');
        }}
      />
    </Screen>
  );
}
