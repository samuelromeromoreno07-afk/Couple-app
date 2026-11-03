import { useState } from 'react';
import { Platform, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { PetView } from '@/components/pet';
import { Button, Card, Input, Row, Screen, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { enableReminders } from '@/data/reminders';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { space } from '@/theme';

export default function Hatch() {
  const { t, fmt } = useT();
  const { state, myName, partnerName } = useCouple();
  const publish = useApp((s) => s.publish);
  const markHatchSeen = useApp((s) => s.markHatchSeen);
  const setReminders = useApp((s) => s.setReminders);
  const [name, setName] = useState(state.pet?.name ?? '');
  const [notifAsked, setNotifAsked] = useState(false);

  return (
    <Screen edges={['top', 'bottom']}>
      <Animated.View entering={ZoomIn.springify().damping(8)} style={{ alignItems: 'center', marginTop: space.lg }}>
        <PetView pet={state.pet} size={170} bounceKey={1} />
      </Animated.View>
      <Txt variant="title" center>
        {t.hatch.title}
      </Txt>
      <Txt center>{fmt(t.hatch.subtitle, { a: myName, b: partnerName })}</Txt>

      <Card>
        <Txt variant="h3">{t.hatch.nameIt}</Txt>
        <Input value={name} onChangeText={setName} placeholder={t.hatch.namePh} maxLength={24} />
      </Card>

      <Card tone="lavender">
        <Txt variant="h3">{t.hatch.widgetTitle}</Txt>
        <Txt>{t.hatch.widgetBody}</Txt>
      </Card>

      {Platform.OS !== 'web' && !notifAsked ? (
        <Card tone="sage">
          <Txt variant="h3">{t.hatch.notifTitle}</Txt>
          <Txt>{t.hatch.notifBody}</Txt>
          <Row>
            <Button
              style={{ flex: 1 }}
              title={t.hatch.notifAllow}
              onPress={async () => {
                if (await enableReminders().catch(() => false)) setReminders(true);
                setNotifAsked(true);
              }}
            />
            <Button style={{ flex: 1 }} variant="ghost" title={t.hatch.notifLater} onPress={() => setNotifAsked(true)} />
          </Row>
        </Card>
      ) : null}

      <View style={{ gap: space.sm }}>
        <Button
          title={t.hatch.go}
          onPress={async () => {
            if (name.trim() && name.trim() !== state.pet?.name) await publish({ type: 'pet_name', name: name.trim() });
            // El layout se encarga de llevarnos a la primera pregunta.
            markHatchSeen();
          }}
        />
      </View>
    </Screen>
  );
}
