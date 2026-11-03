import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Button, Card, Input, Screen, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { useT } from '@/i18n';
import { fonts, radius, space, useColors } from '@/theme';

/**
 * Plantilla "Carta que se abre". En la app se escribe y se ve la vista previa;
 * la versión que recibe tu pareja será una página web (Next.js) que se abre sin la app.
 */
export default function GiftLetter() {
  const { t, fmt } = useT();
  const c = useColors();
  const { myName, partnerName } = useCouple();
  const [to, setTo] = useState(partnerName);
  const [body, setBody] = useState('');
  const [preview, setPreview] = useState(false);
  const [opened, setOpened] = useState(false);
  const flap = useSharedValue(0);
  const lift = useSharedValue(0);

  const flapStyle = useAnimatedStyle(() => ({ transform: [{ perspective: 600 }, { rotateX: `${flap.value * 180}deg` }] }));
  const letterStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.value * 60 }] }));

  if (preview) {
    return (
      <Screen edges={['top', 'bottom']} contentStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
        {!opened ? <Txt variant="muted">{t.gifts.tapToOpen}</Txt> : null}
        <Pressable
          onPress={() => {
            if (opened) return;
            flap.set(withTiming(1, { duration: 500 }));
            lift.set(withSpring(1, { damping: 12 }));
            setTimeout(() => setOpened(true), 650);
          }}
          style={{ width: 300, alignItems: 'center' }}>
          {!opened ? (
            <View style={{ width: 300, height: 200 }}>
              <Animated.View style={letterStyle}>
                <View style={{ width: 300, height: 200, borderRadius: radius.md, backgroundColor: c.primarySoft, borderWidth: 2, borderColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 56 }}>💌</Text>
                  <Text style={{ fontFamily: fonts.title, fontSize: 20, color: c.text }}>{to}</Text>
                </View>
              </Animated.View>
              <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, height: 100, backgroundColor: c.primary, borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md, opacity: 0.85, transformOrigin: 'top' }, flapStyle]} />
            </View>
          ) : (
            <Animated.View entering={FadeIn.duration(600)} style={{ width: 320 }}>
              <Card style={{ padding: space.lg }}>
                <Txt variant="h2">{to},</Txt>
                <Txt style={{ fontSize: 18, lineHeight: 28 }}>{body}</Txt>
                <Txt variant="bodyBold" style={{ textAlign: 'right' }}>
                  {fmt(t.gifts.from, { name: myName })}
                </Txt>
              </Card>
            </Animated.View>
          )}
        </Pressable>
        <View style={{ width: '100%', gap: space.sm, marginTop: space.lg }}>
          <Txt variant="small" center color={c.textMuted}>
            {t.gifts.shareSoon}
          </Txt>
          <Button
            variant="secondary"
            title={`← ${t.common.back}`}
            onPress={() => {
              setPreview(false);
              setOpened(false);
              flap.set(0);
              lift.set(0);
            }}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <Button variant="ghost" title={`✕ ${t.common.close}`} onPress={() => router.back()} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />
      <Txt variant="title">💌 {t.gifts.letterTitle}</Txt>
      <Input label={t.gifts.letterTo} value={to} onChangeText={setTo} maxLength={40} />
      <Input value={body} onChangeText={setBody} placeholder={t.gifts.letterBody} multiline maxLength={2000} style={{ minHeight: 220 }} />
      <Button title={t.gifts.preview} disabled={!body.trim() || !to.trim()} onPress={() => setPreview(true)} />
    </Screen>
  );
}
