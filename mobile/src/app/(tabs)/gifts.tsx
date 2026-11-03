import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { TemplateThumb } from '@/components/gift-views';
import { Icon, type IconName } from '@/components/icons';
import { Badge, Card, Em, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import type { GiftTemplate } from '@/game/types';
import { useT } from '@/i18n';
import { fonts, useColors } from '@/theme';

const TEMPLATES: { id: GiftTemplate; icon: IconName; tone: 'coral' | 'lilac' | 'butter' | 'mint' | 'sky'; free?: boolean }[] = [
  // Como en Ethos: dos plantillas gratis
  { id: 'carta', icon: 'heart', tone: 'coral', free: true },
  { id: 'constelaciones', icon: 'sparkle', tone: 'lilac', free: true },
  { id: 'globos', icon: 'gift', tone: 'sky' },
  { id: 'tarro', icon: 'list', tone: 'mint' },
  { id: 'galleta', icon: 'food', tone: 'butter' },
  { id: 'album', icon: 'phone', tone: 'lilac' },
  { id: 'tarta', icon: 'gift', tone: 'butter' },
  { id: 'rasca', icon: 'sparkle', tone: 'mint' },
  { id: 'mapa', icon: 'pin', tone: 'sky' },
  { id: 'vales', icon: 'calendar', tone: 'coral' },
];

export default function Gifts() {
  const { t, fmt } = useT();
  const c = useColors();
  const { state, me, partnerName } = useCouple();
  const premium = useApp((s) => s.premium);
  const received = [...state.gifts].filter((g) => g.by !== me).reverse();
  const sent = [...state.gifts].filter((g) => g.by === me).reverse();

  const open = (id: GiftTemplate, free?: boolean) =>
    free || premium ? router.push({ pathname: '/gift/new', params: { template: id } }) : router.push('/premium');

  return (
    <Screen>
      <Txt variant="label">{t.giftFlow.kicker}</Txt>
      <Txt variant="title">
        {t.giftFlow.headA} <Em>{t.giftFlow.headB}</Em>
      </Txt>
      <Txt variant="muted">{t.giftFlow.lede}</Txt>

      {received.length ? (
        <>
          <SectionTitle>{t.giftFlow.received}</SectionTitle>
          {received.map((g) => (
            <Card key={g.id} tone={g.openedAt ? 'surface' : 'butter'} onPress={() => router.push({ pathname: '/gift/[id]', params: { id: g.id } })}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Txt variant="label">{fmt(t.giftFlow.newGift, { name: partnerName })}</Txt>
                  <Txt variant="h3">{t.gifts.templates[g.data.template].name}</Txt>
                </View>
                {!g.openedAt ? <Badge label={t.giftFlow.open} /> : <Icon name="check" color={c.text} />}
              </Row>
            </Card>
          ))}
        </>
      ) : null}

      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Txt variant="label">{t.gifts.create}</Txt>
        <Txt variant="label">{fmt(t.giftFlow.galleryCount, { n: TEMPLATES.length, free: TEMPLATES.filter((x) => x.free).length })}</Txt>
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 22 }}>
        {TEMPLATES.map((tpl, i) => {
          const copy = t.gifts.templates[tpl.id];
          return (
            <View key={tpl.id} style={{ width: '47.9%', gap: 8 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={copy.name} onPress={() => open(tpl.id, tpl.free)}>
                <TemplateThumb template={tpl.id} label={tpl.free ? t.common.free : t.common.premium} />
              </Pressable>
              <Row gap={8} style={{ alignItems: 'baseline' }}>
                <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: c.textMuted }}>{String(i + 1).padStart(2, '0')}</Text>
                <Text style={{ flex: 1, fontFamily: fonts.title, fontSize: 19, lineHeight: 22, color: c.text }}>{copy.name}</Text>
              </Row>
              <Text numberOfLines={3} style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: c.textMuted }}>
                {copy.desc}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => open(tpl.id, tpl.free)}
                style={({ pressed }) => ({ alignSelf: 'flex-start', backgroundColor: c.ink, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, opacity: pressed ? 0.85 : 1 })}>
                <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 13, color: c.onInk }}>{t.giftFlow.makeThis}  →</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
      {!premium ? <Txt variant="small" color={c.textMuted}>{t.giftFlow.freeOne}</Txt> : null}

      {sent.length ? (
        <>
          <SectionTitle>{t.giftFlow.sent}</SectionTitle>
          {sent.map((g) => (
            <Card key={g.id} onPress={() => router.push({ pathname: '/gift/[id]', params: { id: g.id } })}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt variant="h3">{t.gifts.templates[g.data.template].name}</Txt>
                <Txt variant="small" color={g.openedAt ? c.text : c.textMuted}>
                  {g.opens ? `✓ ${fmt(t.giftFlow.cover.opens, { n: g.opens })}` : t.giftFlow.notOpened}
                </Txt>
              </Row>
              {g.data.template === 'vales' && g.redeemed.length ? (
                <Txt variant="small">{g.redeemed.map((i) => (g.data.template === 'vales' ? g.data.coupons[i] : '')).join(' · ')}</Txt>
              ) : null}
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  );
}
