import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { PetView } from '@/components/pet';
import { Badge, Button, Card, Chip, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { ITEMS, itemById, slotId, ZONES, type Item, type ZoneId } from '@/game/catalog';
import type { AccessorySlot } from '@/game/types';
import { coupleLevel } from '@/game/rules';
import { useT } from '@/i18n';
import { radius, space, useColors } from '@/theme';

export default function Shop() {
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { state } = useCouple();
  const premium = useApp((s) => s.premium);
  const publish = useApp((s) => s.publish);
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'hogar' | 'mascota'>(params.tab === 'mascota' ? 'mascota' : 'hogar');
  const [zone, setZone] = useState<ZoneId>('habitacion');
  const [slot, setSlot] = useState<string | null>(null);
  const level = coupleLevel(state.earned).level;
  const zoneMeta = ZONES.find((z) => z.id === zone)!;
  const unlocked = level >= zoneMeta.minLevel;
  const owned = ITEMS.filter((i) => state.inventory.includes(i.id) && !i.slot && (i.zone === zone || i.reward));
  const forSale = ITEMS.filter((i) => i.zone === zone && !i.reward);


  return (
    <Screen edges={['top', 'bottom']}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt variant="title">{t.shop.title}</Txt>
        <Button variant="ghost" title={t.common.close} onPress={() => router.back()} />
      </Row>
      <Txt variant="muted">{t.shop.subtitle}</Txt>
      <Txt variant="h3">✨ {state.chispas} {t.home.chispas} · {fmt(t.home.level, { n: level })}</Txt>
      <Row>
        <Chip label={`🏡 ${t.wardrobe.homeTab}`} selected={tab === 'hogar'} onPress={() => setTab('hogar')} />
        <Chip label={`👒 ${t.wardrobe.tab}`} selected={tab === 'mascota'} onPress={() => setTab('mascota')} />
      </Row>

      {tab === 'mascota' ? (
        <Wardrobe />
      ) : (
      <>
      <Row>
        {ZONES.map((z) => (
          <Pressable
            key={z.id}
            onPress={() => {
              setZone(z.id);
              setSlot(null);
            }}
            style={{ flex: 1, padding: space.sm, borderRadius: radius.md, alignItems: 'center', backgroundColor: z.id === zone ? c.primarySoft : c.surface, borderWidth: 1.5, borderColor: z.id === zone ? c.primary : c.border }}>
            <Text style={{ fontSize: 26 }}>{level >= z.minLevel ? z.emoji : '🔒'}</Text>
            <Txt variant="small">{z.name[locale]}</Txt>
          </Pressable>
        ))}
      </Row>

      {!unlocked ? (
        <Card tone="alt">
          <Txt variant="h3">🔒 {fmt(t.shop.lockedLevel, { n: zoneMeta.minLevel })}</Txt>
        </Card>
      ) : (
        <>
          <Card tone="alt">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' }}>
              {Array.from({ length: zoneMeta.slots }, (_, i) => {
                const id = slotId(zone, i);
                const item = state.placed[id] ? itemById(state.placed[id]) : null;
                const selected = slot === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => setSlot(selected ? null : id)}
                    style={{ width: 90, height: 90, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, borderWidth: 2, borderStyle: item ? 'solid' : 'dashed', borderColor: selected ? c.primary : c.border }}>
                    {item ? <Text style={{ fontSize: 44 }}>{item.emoji}</Text> : <Txt variant="small" color={c.textMuted}>{t.shop.emptySlot}</Txt>}
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {slot ? (
            <Card>
              <Txt variant="bodyBold">{t.shop.choose}</Txt>
              {owned.length === 0 ? <Txt variant="muted">{t.shop.nothingOwned}</Txt> : null}
              <Row style={{ flexWrap: 'wrap' }}>
                {owned.map((i) => (
                  <Pressable
                    key={i.id}
                    onPress={async () => {
                      await publish({ type: 'place', slot, itemId: i.id });
                      setSlot(null);
                    }}
                    style={{ padding: 8, borderRadius: radius.sm, backgroundColor: c.surfaceAlt }}>
                    <Text style={{ fontSize: 32 }}>{i.emoji}</Text>
                  </Pressable>
                ))}
              </Row>
              {state.placed[slot] ? (
                <Button
                  variant="ghost"
                  title={t.shop.remove}
                  onPress={async () => {
                    await publish({ type: 'place', slot, itemId: null });
                    setSlot(null);
                  }}
                />
              ) : null}
            </Card>
          ) : null}

          <SectionTitle>{zoneMeta.emoji} {zoneMeta.name[locale]}</SectionTitle>
          {forSale.map((i) => {
            const have = state.inventory.includes(i.id);
            const locked = i.premium && !premium;
            const affordable = state.chispas >= i.price;
            return (
              <Card key={i.id}>
                <Row gap={space.md}>
                  <Text style={{ fontSize: 36 }}>{i.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Row>
                      <Txt variant="bodyBold">{i.name[locale]}</Txt>
                      {i.premium ? <Badge label={t.common.premium} /> : null}
                    </Row>
                    <Txt variant="muted">✨ {i.price}</Txt>
                  </View>
                  {have ? (
                    <Txt variant="bodyBold" color={c.sage}>{t.shop.owned} ✓</Txt>
                  ) : locked ? (
                    <Button variant="secondary" title={t.common.premium} onPress={() => router.push('/premium')} />
                  ) : (
                    <Button
                      variant={affordable ? 'primary' : 'secondary'}
                      disabled={!affordable}
                      title={affordable ? t.shop.buy : t.shop.notEnough}
                      onPress={() => publish({ type: 'buy', itemId: i.id })}
                      style={{ minHeight: 40, paddingHorizontal: space.md }}
                    />
                  )}
                </Row>
              </Card>
            );
          })}
        </>
      )}

      </>
      )}

      {tab === 'hogar' && state.inventory.some((id) => itemById(id)?.reward) ? (
        <>
          <SectionTitle>{t.shop.rewards}</SectionTitle>
          <Row style={{ flexWrap: 'wrap' }}>
            {state.inventory.map(itemById).filter((i) => i?.reward).map((i) => (
              <Card key={i!.id} style={{ alignItems: 'center', width: 100 }}>
                <Text style={{ fontSize: 32 }}>{i!.emoji}</Text>
                <Txt variant="small" center>{i!.name[locale]}</Txt>
              </Card>
            ))}
          </Row>
        </>
      ) : null}
    </Screen>
  );
}

/** Armario de la mascota: accesorios por zona del cuerpo (como los disfraces de Widgetable). */
function Wardrobe() {
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { state } = useCouple();
  const premium = useApp((s) => s.premium);
  const publish = useApp((s) => s.publish);
  const pet = state.pet!;
  const slots: AccessorySlot[] = ['cabeza', 'cara', 'cuello'];

  const row = (i: Item) => {
    const have = state.inventory.includes(i.id);
    const wearing = pet.wearing?.[i.slot!] === i.id;
    const locked = i.premium && !premium;
    const affordable = state.chispas >= i.price;
    return (
      <Card key={i.id}>
        <Row gap={space.md}>
          <Text style={{ fontSize: 34 }}>{i.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Row>
              <Txt variant="bodyBold">{i.name[locale]}</Txt>
              {i.premium ? <Badge label={t.common.premium} /> : null}
            </Row>
            <Txt variant="muted">{have ? (wearing ? t.wardrobe.wearing : t.shop.owned) : `✨ ${i.price}`}</Txt>
          </View>
          {have ? (
            <Button
              variant={wearing ? 'secondary' : 'primary'}
              title={wearing ? t.wardrobe.takeOff : t.wardrobe.wear}
              onPress={() => publish({ type: 'wear', slot: i.slot!, itemId: wearing ? null : i.id })}
              style={{ minHeight: 40, paddingHorizontal: space.md }}
            />
          ) : locked ? (
            <Button variant="secondary" title={t.common.premium} onPress={() => router.push('/premium')} />
          ) : (
            <Button
              variant={affordable ? 'primary' : 'secondary'}
              disabled={!affordable}
              title={affordable ? t.shop.buy : t.shop.notEnough}
              onPress={() => publish({ type: 'buy', itemId: i.id })}
              style={{ minHeight: 40, paddingHorizontal: space.md }}
            />
          )}
        </Row>
      </Card>
    );
  };

  return (
    <>
      <Card tone="lavender" style={{ alignItems: 'center' }}>
        <PetView pet={pet} size={140} />
        <Txt variant="h3">{fmt(t.wardrobe.title, { name: pet.name ?? t.pet.unnamed })}</Txt>
      </Card>
      {slots.map((slot) => (
        <View key={slot} style={{ gap: space.sm }}>
          <SectionTitle>{t.wardrobe.slots[slot]}</SectionTitle>
          {ITEMS.filter((i) => i.slot === slot).map(row)}
        </View>
      ))}
      <Txt variant="small" center color={c.textMuted}>
        {t.shop.subtitle}
      </Txt>
    </>
  );
}
