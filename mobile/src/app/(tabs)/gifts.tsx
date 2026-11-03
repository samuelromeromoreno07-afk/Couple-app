import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icons';
import { Badge, Card, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import type { GiftTemplate } from '@/game/types';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, stroke, useColors } from '@/theme';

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
      <Txt variant="title">{t.gifts.title}</Txt>
      <Txt variant="muted">{t.gifts.subtitle}</Txt>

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

      <SectionTitle>{t.gifts.create}</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {TEMPLATES.map((tpl) => {
          const copy = t.gifts.templates[tpl.id];
          return (
            <View key={tpl.id} style={{ width: '47.9%' }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={copy.name}
                onPress={() => open(tpl.id, tpl.free)}
                style={({ pressed }) => ({
                  height: 168,
                  borderRadius: 26,
                  padding: 14,
                  gap: 6,
                  backgroundColor: c[tpl.tone],
                  borderWidth: stroke.line,
                  borderBottomWidth: pressed ? stroke.line : stroke.lift,
                  borderColor: c.border,
                  transform: [{ translateY: pressed ? 3 : 0 }],
                })}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF6F0', borderWidth: 1, borderColor: 'rgba(42,15,31,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={tpl.icon} color={BLOCK_TEXT} fill={c[tpl.tone]} />
                </View>
                <Text style={{ fontFamily: fonts.titleBold, fontSize: 17, lineHeight: 21, color: BLOCK_TEXT }}>{copy.name}</Text>
                <Text numberOfLines={3} style={{ fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, color: '#4A3A55' }}>
                  {copy.desc}
                </Text>
              </Pressable>
              <View style={{ position: 'absolute', top: -9, right: 12 }}>
                {tpl.free ? <Badge tone="sage" label={t.common.free} /> : !premium ? <Badge label={t.common.premium} /> : null}
              </View>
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
