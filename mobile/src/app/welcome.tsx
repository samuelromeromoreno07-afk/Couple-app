import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { PetView } from '@/components/pet';
import { Button, Em, Screen, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { fonts, softShadow, useColors } from '@/theme';

export default function Welcome() {
  const { t } = useT();
  const c = useColors();
  return (
    <Screen edges={['top', 'bottom']} contentStyle={{ flexGrow: 1, gap: 22, paddingTop: 28 }}>
      <Txt variant="label">{t.welcome.kicker}</Txt>
      <Txt variant="display" style={{ fontSize: 50, lineHeight: 52 }}>
        {t.welcome.titleA} <Em>{t.welcome.titleB}</Em>
      </Txt>
      <Txt style={{ fontSize: 17, lineHeight: 26, color: c.textMuted }}>{t.welcome.tagline}</Txt>

      {/* Polaroid con el huevo */}
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <View style={{ width: 250, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 12, paddingBottom: 18, transform: [{ rotate: '-3deg' }], ...softShadow }}>
          <View style={{ height: 210, borderRadius: 12, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center' }}>
            <PetView pet={null} egg size={150} />
          </View>
          <Text style={{ fontFamily: fonts.hand, fontSize: 24, color: '#5D4652', marginTop: 10, textAlign: 'center' }}>{t.welcome.polaroid}</Text>
        </View>
      </View>

      <View style={{ flex: 1 }} />
      <View style={{ gap: 6 }}>
        <Button title={t.welcome.start} onPress={() => router.push({ pathname: '/profile', params: { mode: 'create' } })} />
        <Button variant="ghost" title={t.welcome.haveCode} onPress={() => router.push({ pathname: '/profile', params: { mode: 'join' } })} />
        <Txt variant="small" center color={c.textMuted}>
          {t.welcome.footnote}
        </Txt>
      </View>
    </Screen>
  );
}
