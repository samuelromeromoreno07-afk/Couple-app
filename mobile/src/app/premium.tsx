import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { PetView } from '@/components/pet';
import { Badge, Button, Card, Row, Screen, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { transport, useApp } from '@/data/store';
import { useT } from '@/i18n';
import { radius, space, useColors } from '@/theme';

/**
 * Muro de pago. Los pagos reales irán con RevenueCat (suscripción de pareja:
 * uno paga y se activa `couples.premium_until` para los dos).
 */
export default function Premium() {
  const { trial } = useLocalSearchParams<{ trial?: string }>();
  const { t } = useT();
  const c = useColors();
  const { state } = useCouple();
  const premium = useApp((s) => s.premium);
  const setPremium = useApp((s) => s.setPremium);
  const [plan, setPlan] = useState<'yearly' | 'monthly'>('yearly');

  return (
    <Screen edges={['top', 'bottom']}>
      <Row style={{ justifyContent: 'flex-end' }}>
        <Button variant="ghost" title={trial ? t.hatch.notifLater : t.common.close} onPress={() => router.back()} />
      </Row>
      <View style={{ alignItems: 'center' }}>
        <PetView pet={state.pet} size={110} />
        <Txt variant="title" center>
          {t.premium.title}
        </Txt>
        <Txt variant="h3" center>
          {t.premium.subtitle}
        </Txt>
      </View>
      <Card tone="lavender">
        {t.premium.features.map((f) => (
          <Txt key={f}>• {f}</Txt>
        ))}
      </Card>
      {premium ? (
        <Card tone="sage">
          <Txt variant="h3" center>
            {t.premium.active}
          </Txt>
        </Card>
      ) : (
        <>
          {(['yearly', 'monthly'] as const).map((p) => (
            <Pressable
              key={p}
              onPress={() => setPlan(p)}
              style={{ borderRadius: radius.md, borderWidth: 2.5, borderColor: plan === p ? c.primary : c.border, backgroundColor: c.surface, padding: space.md }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt variant="h3">{p === 'yearly' ? t.premium.yearly : t.premium.monthly}</Txt>
                {p === 'yearly' ? <Badge tone="primary" label={t.premium.yearlyBadge} /> : null}
              </Row>
            </Pressable>
          ))}
          <Button title={t.premium.trial} onPress={() => (transport.mode === 'demo' ? setPremium(true) : router.back())} />
          {transport.mode === 'demo' ? (
            <Button variant="ghost" title={t.premium.demoActivate} onPress={() => setPremium(true)} />
          ) : null}
        </>
      )}
      <Txt variant="small" center color={c.textMuted}>
        {t.premium.note}
      </Txt>
    </Screen>
  );
}
