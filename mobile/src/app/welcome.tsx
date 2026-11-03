import { router } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NestScene } from '@/components/nest';
import { Button, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { space, stroke, useColors } from '@/theme';

export default function Welcome() {
  const { t } = useT();
  const c = useColors();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.butter }} edges={['top']}>
      <NestScene height={380} />
      <View
        style={{
          flex: 1,
          backgroundColor: c.background,
          borderTopWidth: stroke.line,
          borderColor: c.border,
          borderTopLeftRadius: 36,
          borderTopRightRadius: 36,
          padding: space.lg,
          gap: space.md,
        }}>
        <Txt variant="label" color={c.textMuted}>
          {t.welcome.kicker}
        </Txt>
        <Txt variant="title" style={{ fontSize: 42, lineHeight: 46 }}>
          {t.welcome.title}
        </Txt>
        <Txt style={{ fontSize: 17, lineHeight: 24 }}>{t.welcome.tagline}</Txt>
        <View style={{ flex: 1 }} />
        <Button title={t.welcome.start} onPress={() => router.push({ pathname: '/profile', params: { mode: 'create' } })} />
        <Button variant="ghost" title={t.welcome.haveCode} onPress={() => router.push({ pathname: '/profile', params: { mode: 'join' } })} />
        <SafeAreaView edges={['bottom']} />
      </View>
    </SafeAreaView>
  );
}
