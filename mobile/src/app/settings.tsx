import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Share } from 'react-native';

import { Button, Card, Chip, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { disableReminders, enableReminders } from '@/data/reminders';
import { transport, useApp } from '@/data/store';
import { useT } from '@/i18n';
import { useColors } from '@/theme';

export default function Settings() {
  const { t, locale } = useT();
  const c = useColors();
  const { state, me, myName, partnerName } = useCouple();
  const code = useApp((s) => s.code);
  const themePref = useApp((s) => s.themePref);
  const setTheme = useApp((s) => s.setTheme);
  const setLocale = useApp((s) => s.setLocale);
  const premium = useApp((s) => s.premium);
  const events = useApp((s) => s.events);
  const resetLocal = useApp((s) => s.resetLocal);
  const remindersOn = useApp((s) => s.remindersOn);
  const setReminders = useApp((s) => s.setReminders);

  const exportMemories = () =>
    Share.share({
      title: 'Nido',
      message: JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          startedOn: state.startedOn,
          profiles: state.profiles,
          pet: state.pet,
          answers: state.answers,
          notes: state.notes,
          moods: state.moods,
          dates: state.dates,
          events,
        },
        null,
        2,
      ),
    });

  const unpair = () =>
    Alert.alert(t.settings.unpairTitle, t.settings.unpairBody, [
      { text: t.common.cancel, style: 'cancel' },
      { text: t.settings.export, onPress: exportMemories },
      {
        text: t.settings.unpairConfirm,
        style: 'destructive',
        onPress: async () => {
          try {
            await transport.unpair();
          } finally {
            resetLocal();
          }
        },
      },
    ]);

  return (
    <Screen edges={['top', 'bottom']}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt variant="title">{t.settings.title}</Txt>
        <Button variant="ghost" title={t.common.close} onPress={() => router.back()} />
      </Row>

      <Card>
        <Txt variant="bodyBold">{t.settings.profile}</Txt>
        <Txt>
          {myName} · 🎂 {state.profiles[me]?.birthday.split('-').reverse().join('/')}
        </Txt>
        <Txt variant="bodyBold">{t.settings.couple}</Txt>
        <Txt>
          {myName} & {partnerName}
        </Txt>
        <Txt variant="muted">
          {t.settings.code}: {code}
        </Txt>
      </Card>

      <Card tone="lavender" onPress={() => router.push('/premium')}>
        <Txt variant="h3">{premium ? t.premium.active : t.premium.title}</Txt>
        {!premium ? <Txt>{t.premium.subtitle}</Txt> : null}
      </Card>

      <SectionTitle>{t.settings.language}</SectionTitle>
      <Row>
        <Chip label="Español" selected={locale === 'es'} onPress={() => setLocale('es')} />
        <Chip label="English" selected={locale === 'en'} onPress={() => setLocale('en')} />
      </Row>

      <SectionTitle>{t.settings.theme}</SectionTitle>
      <Row>
        {(['system', 'light', 'dark'] as const).map((th) => (
          <Chip key={th} label={t.settings.themes[th]} selected={themePref === th} onPress={() => setTheme(th)} />
        ))}
      </Row>

      <SectionTitle>{t.reminders.title}</SectionTitle>
      <Card style={{ gap: 10 }}>
        <Txt>{t.reminders.body}</Txt>
        <Row>
          <Chip
            label={t.reminders.on}
            selected={remindersOn}
            onPress={async () => {
              if (await enableReminders()) setReminders(true);
              else Alert.alert(t.reminders.denied);
            }}
          />
          <Chip
            label={t.reminders.off}
            selected={!remindersOn}
            onPress={async () => {
              await disableReminders();
              setReminders(false);
            }}
          />
        </Row>
      </Card>

      <SectionTitle>{t.settings.privacy}</SectionTitle>
      <Card tone="sage">
        <Txt>{t.settings.privacyBody}</Txt>
      </Card>
      <Button variant="secondary" title={t.settings.export} onPress={exportMemories} />
      <Button variant="danger" title={t.settings.unpair} onPress={unpair} />

      <SectionTitle>{t.settings.mode}</SectionTitle>
      <Txt variant="muted">{transport.mode === 'demo' ? t.settings.demoMode : t.settings.liveMode}</Txt>
      {transport.mode === 'demo' ? <Button variant="ghost" title={t.settings.resetDemo} onPress={resetLocal} /> : null}
      <Txt variant="small" color={c.textMuted}>
        {t.settings.version} {Constants.expoConfig?.version}
      </Txt>
    </Screen>
  );
}
