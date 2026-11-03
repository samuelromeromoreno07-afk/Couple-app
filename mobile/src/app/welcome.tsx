import { router } from 'expo-router';
import { View } from 'react-native';

import { PetView } from '@/components/pet';
import { Button, Card, Screen, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { space } from '@/theme';

export default function Welcome() {
  const { t } = useT();
  return (
    <Screen edges={['top', 'bottom']} contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <PetView pet={null} egg size={150} />
        <Txt variant="title" center>
          {t.appName}
        </Txt>
        <Txt variant="h3" center>
          {t.welcome.tagline}
        </Txt>
      </View>
      <Card tone="alt" style={{ gap: space.sm }}>
        {t.welcome.bullets.map((b) => (
          <Txt key={b}>• {b}</Txt>
        ))}
      </Card>
      <View style={{ gap: space.sm }}>
        <Button title={t.welcome.start} onPress={() => router.push({ pathname: '/profile', params: { mode: 'create' } })} />
        <Button
          variant="ghost"
          title={t.welcome.haveCode}
          onPress={() => router.push({ pathname: '/profile', params: { mode: 'join' } })}
        />
      </View>
    </Screen>
  );
}
