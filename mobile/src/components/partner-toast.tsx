import * as Haptics from 'expo-haptics';
import { useEffect, useMemo } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { moodMeta } from '@/content/moods';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { fonts, radius, useColors } from '@/theme';

/**
 * Aviso dentro de la app cuando llega algo de tu pareja (toque, nota, respuesta, ánimo).
 * Fuera de la app esto lo harán las notificaciones push.
 */
export function PartnerToast() {
  const events = useApp((s) => s.events);
  const seenSeq = useApp((s) => s.seenSeq);
  const markSeen = useApp((s) => s.markSeen);
  const { partner, partnerName } = useCouple();
  const { t, fmt } = useT();
  const c = useColors();
  const insets = useSafeAreaInsets();

  const last = events[events.length - 1];
  const latest = useMemo(() => {
    if (seenSeq === 0) return null;
    for (let i = events.length - 1; i >= 0 && events[i].seq > seenSeq; i--) {
      const e = events[i];
      if (e.by === partner && ['touch', 'note', 'answer', 'mood', 'doodle', 'answer_react', 'gift_send', 'gift_open', 'voucher_redeem', 'photo'].includes(e.type)) return e;
    }
    return null;
  }, [events, seenSeq, partner]);

  // La primera vez no mostramos avisos de cosas antiguas.
  useEffect(() => {
    if (seenSeq === 0 && last) markSeen(last.seq);
  }, [seenSeq, last, markSeen]);

  useEffect(() => {
    if (!latest) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = setTimeout(() => markSeen(latest.seq), 3500);
    return () => clearTimeout(id);
  }, [latest, markSeen]);

  if (!latest) return null;
  let text = '';
  if (latest.type === 'touch') text = fmt(t.touches.received[latest.kind ?? 'miss_you'], { name: partnerName });
  else if (latest.type === 'doodle') text = `✏️ ${fmt(t.doodle.from, { name: partnerName })}`;
  else if (latest.type === 'gift_send') text = `🎁 ${fmt(t.giftFlow.newGift, { name: partnerName })}`;
  else if (latest.type === 'gift_open') text = `🎁 ${partnerName}: ${t.giftFlow.opened}`;
  else if (latest.type === 'voucher_redeem') {
    const g = useApp.getState().events.find((e) => e.type === 'gift_send' && e.giftId === latest.giftId);
    const coupon = g?.type === 'gift_send' && g.data.template === 'vales' ? g.data.coupons[latest.index] : '';
    text = fmt(t.giftFlow.vales.redeemedBy, { name: partnerName, coupon });
  } else if (latest.type === 'photo') text = `📷 ${fmt(t.photos.fromPartner, { name: partnerName })}`;
  else if (latest.type === 'answer_react') text = fmt(t.question.reacted, { name: partnerName, emoji: latest.emoji });
  else if (latest.type === 'note') text = fmt(t.home.partnerNote, { name: partnerName, text: latest.text });
  else if (latest.type === 'answer') text = `${partnerName} ✍️ ${t.question.title}`;
  else if (latest.type === 'mood') text = `${partnerName} ${moodMeta(latest.mood).emoji} ${t.us.moods[latest.mood]}`;

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16 }}>
      <Animated.View key={latest.seq} entering={FadeInUp} exiting={FadeOutUp}>
        <Pressable
          onPress={() => markSeen(latest.seq)}
          style={{
            backgroundColor: c.surface,
            borderRadius: radius.md,
            padding: 14,
            borderWidth: 1,
            borderColor: c.border,
            shadowColor: c.shadow,
            shadowOpacity: 0.2,
            shadowRadius: 16,
            elevation: 6,
          }}>
          <Text style={{ fontFamily: fonts.bodyBold, color: c.text, fontSize: 15 }} numberOfLines={2}>
            {text}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
