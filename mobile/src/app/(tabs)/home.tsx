import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Avatar } from '@/components/couple';
import { Icon, type IconName } from '@/components/icons';
import { petMood } from '@/components/pet';
import { Room } from '@/components/room';
import { Button, Card, IconButton, Row, Screen, Txt } from '@/components/ui';
import { challengeOfDay } from '@/content/questions';
import { TOUCH_EMOJI } from '@/content/touches';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { slotId } from '@/game/catalog';
import { daysBetween, daysTogether, toDayKey } from '@/game/dates';
import { distanceStatus } from '@/game/distance';
import { coupleLevel, stageProgress } from '@/game/rules';
import type { CareAction, TouchKind } from '@/game/types';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, radius, stroke, useColors, type Colors } from '@/theme';

const CARE: { action: CareAction; icon: IconName }[] = [
  { action: 'comer', icon: 'food' },
  { action: 'banar', icon: 'bath' },
  { action: 'jugar', icon: 'ball' },
  { action: 'dormir', icon: 'moon' },
];

const TOUCH_TONE = (c: Colors): Record<TouchKind, string> => ({
  miss_you: c.coral,
  hug: c.butter,
  kiss: c.lilac,
  good_morning: c.sky,
  good_night: c.mint,
});

export default function Home() {
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { state, me, partner, myName, partnerName, today, streak } = useCouple();
  const coupleId = useApp((s) => s.coupleId) ?? '';
  const publish = useApp((s) => s.publish);
  const [sent, setSent] = useState<TouchKind | null>(null);

  const pet = state.pet!;
  const petName = pet.name ?? t.pet.unnamed;
  const stage = stageProgress(pet.xp);
  const level = coupleLevel(state.earned);
  const together = state.startedOn ? daysTogether(state.startedOn, today) : 0;
  const answeredToday = !!state.answers[today]?.[me];
  const partnerAnsweredToday = !!(partner && state.answers[today]?.[partner]);
  const challenge = challengeOfDay(coupleId, today);
  const challengeDone = !!state.challenges[today];
  const lastEv = state.lastEvent;
  const fromPartner = lastEv && lastEv.by === partner ? lastEv : null;
  const careToday = state.care[today] ?? {};
  const touchesToday = state.notes.filter((n) => n.kind === 'touch' && toDayKey(new Date(n.at)) === today).length;
  const gift = state.dailyGifts[today]?.[me];
  const dist = distanceStatus(state.distance, me, partner);
  const meetIn = state.meetOn ? daysBetween(today, state.meetOn) : -1;
  const items = Array.from({ length: 6 }, (_, i) => state.placed[slotId('habitacion', i)]).filter(Boolean) as string[];
  const tones = TOUCH_TONE(c);

  // La mascota cuenta lo último que ha pasado
  const bubble =
    fromPartner?.type === 'touch'
      ? fmt(t.touches.received[fromPartner.kind ?? 'miss_you'], { name: partnerName })
      : fromPartner?.type === 'note'
        ? `${partnerName}: «${fromPartner.text.slice(0, 40)}»`
        : t.pet.mood[petMood(pet)];

  const streakText = streak.doneToday
    ? t.home.streakDone
    : streak.usingLifesaver
      ? t.home.streakLifesaver
      : streak.atRisk
        ? t.home.streakRisk
        : t.home.streakStart;

  return (
    <Screen contentStyle={{ gap: 14 }}>
      {/* Pareja */}
      <Row style={{ justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" onPress={() => router.navigate('/us')}>
          <Row gap={12}>
            <View style={{ flexDirection: 'row' }}>
              <Avatar name={myName} mood={state.moods[today]?.[me]} tone="primary" size={44} />
              <View style={{ marginLeft: -12 }}>
                <Avatar name={partnerName} mood={partner ? state.moods[today]?.[partner] : undefined} tone="lavender" size={44} />
              </View>
            </View>
            <View>
              <Txt variant="h3">
                {myName} & {partnerName}
              </Txt>
              <Txt variant="muted">{fmt(t.home.daysTogether, { n: together })}</Txt>
            </View>
          </Row>
        </Pressable>
        <Row>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.surface, borderWidth: 2, borderColor: c.border, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Icon name="sparkle" size={16} color={c.text} fill={c.butter} />
            <Text style={{ fontFamily: fonts.titleBold, fontSize: 15, color: c.text }}>{state.chispas}</Text>
          </View>
          <IconButton label={t.settings.title} icon={<Icon name="settings" size={20} color={c.text} />} onPress={() => router.push('/settings')} size={40} />
        </Row>
      </Row>

      {/* Habitación */}
      <Room
        pet={pet}
        items={items}
        bubble={bubble}
        name={petName}
        stageLabel={`${t.pet.stages[stage.stage]} · ${fmt(t.home.level, { n: level.level })}`}
        stageProgress={stage.progress}
        bounceKey={fromPartner?.id ?? null}
      />

      {/* Cuidados */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {CARE.map(({ action, icon }) => {
          const who = careToday[action] ?? [];
          const mine = who.includes(me);
          const theirs = !!partner && who.includes(partner);
          return (
            <Pressable
              key={action}
              accessibilityRole="button"
              accessibilityLabel={t.care.actions[action]}
              accessibilityState={{ disabled: mine }}
              disabled={mine}
              onPress={() => publish({ type: 'pet_care', action })}
              style={({ pressed }) => ({
                flex: 1,
                height: 80,
                borderRadius: 22,
                borderWidth: stroke.line,
                borderBottomWidth: pressed || mine ? stroke.line : stroke.lift,
                borderColor: c.border,
                backgroundColor: mine ? c.mint : c.surface,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                transform: [{ translateY: pressed || mine ? 3 : 0 }],
              })}>
              <Icon name={mine ? 'check' : icon} size={26} color={mine ? BLOCK_TEXT : c.text} />
              <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 12, color: mine ? BLOCK_TEXT : c.text }}>{t.care.actions[action]}</Text>
              {theirs ? (
                <View style={{ position: 'absolute', top: -7, right: -5, width: 20, height: 20, borderRadius: 10, backgroundColor: c.lilac, borderWidth: 2, borderColor: c.border }} />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {/* Mosaico tipo widgets */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Tile tone="butter" label={t.home.streak} icon="flame" big={String(streak.days)} sub={streakText} />
        <Tile
          tone="lilac"
          label={t.home.questionCta}
          icon="chat"
          big={answeredToday ? '✓' : '?'}
          sub={
            answeredToday
              ? t.home.questionAnswered
              : partnerAnsweredToday
                ? fmt(t.question.partnerAnswered, { name: partnerName })
                : t.home.questionPending
          }
          onPress={() => router.navigate('/question')}
        />
        <Tile
          tone="mint"
          label={t.dailyGift.title}
          icon="gift"
          big={gift !== undefined ? `+${gift}` : t.dailyGift.open}
          sub={gift !== undefined ? t.dailyGift.comeBack : t.home.chispas}
          onPress={gift === undefined ? () => publish({ type: 'daily_gift' }) : undefined}
        />
        {meetIn >= 0 ? (
          <Tile
            tone="sky"
            label={t.us.meetTitle}
            icon="calendar"
            big={String(meetIn)}
            sub={meetIn === 0 ? t.us.meetToday : fmt(t.us.meetIn, { n: meetIn })}
            onPress={() => router.navigate('/us')}
          />
        ) : (
          <Tile
            tone="sky"
            label={t.us.distance}
            icon="pin"
            big={dist.kind === 'km' ? `${dist.km} km` : dist.kind === 'near' ? '<1 km' : '—'}
            sub={dist.kind === 'off' ? t.distance.enable : dist.kind === 'paused' ? t.distance.paused : partnerName}
            onPress={() => router.navigate('/us')}
          />
        )}
      </View>

      {/* Love bombs */}
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt variant="label">{t.touches.title}</Txt>
        <Txt variant="small" color={c.textMuted}>
          {fmt(t.touches.today, { n: touchesToday })}
        </Txt>
      </Row>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
        {(Object.keys(TOUCH_EMOJI) as TouchKind[]).map((kind) => (
          <Pressable
            key={kind}
            accessibilityRole="button"
            onPress={async () => {
              await publish({ type: 'touch', kind });
              setSent(kind);
              setTimeout(() => setSent(null), 1500);
            }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 14,
              height: 46,
              borderRadius: radius.pill,
              borderWidth: stroke.line,
              borderBottomWidth: pressed ? stroke.line : 5,
              borderColor: c.border,
              backgroundColor: sent === kind ? c.ink : tones[kind],
              transform: [{ translateY: pressed ? 2 : 0 }],
            })}>
            <Text style={{ fontSize: 18 }}>{TOUCH_EMOJI[kind]}</Text>
            <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 14, color: sent === kind ? c.onInk : BLOCK_TEXT }}>
              {sent === kind ? t.touches.sent : t.touches.kinds[kind]}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Reto del día */}
      <Card tone="coral" style={{ gap: 10 }}>
        <Txt variant="label">{t.home.challenge}</Txt>
        <Txt variant="h3">{locale === 'en' ? challenge.en : challenge.es}</Txt>
        {challengeDone ? (
          <Row gap={6}>
            <Icon name="check" size={18} color={BLOCK_TEXT} />
            <Txt variant="bodyBold">{t.home.challengeCompleted}</Txt>
          </Row>
        ) : (
          <Button variant="primary" small title={t.home.challengeDone} onPress={() => publish({ type: 'challenge_done', challengeId: challenge.id })} />
        )}
      </Card>

      {/* Accesos */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Shortcut icon="home" label={t.home.decorate} onPress={() => router.push('/shop')} />
        <Shortcut icon="hanger" label={t.wardrobe.tab} onPress={() => router.push({ pathname: '/shop', params: { tab: 'mascota' } })} />
        <Shortcut icon="phone" label={t.widgets.title} onPress={() => router.push('/widgets')} />
      </View>
    </Screen>
  );
}

function Tile({
  label,
  icon,
  big,
  sub,
  tone,
  onPress,
}: {
  label: string;
  icon: IconName;
  big: string;
  sub: string;
  tone: 'butter' | 'lilac' | 'mint' | 'sky';
  onPress?: () => void;
}) {
  return (
    <View style={{ width: '47.9%' }}>
      <Card tone={tone} onPress={onPress} style={{ height: 124, justifyContent: 'space-between', padding: 14, borderRadius: 26 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt variant="label" numberOfLines={1} style={{ flex: 1 }}>
            {label}
          </Txt>
          <Icon name={icon} size={20} color={BLOCK_TEXT} fill="#FFF6EC" />
        </Row>
        <Text style={{ fontFamily: fonts.titleBold, fontSize: 36, lineHeight: 40, color: BLOCK_TEXT }} numberOfLines={1} adjustsFontSizeToFit>
          {big}
        </Text>
        <Txt variant="small" numberOfLines={1}>
          {sub}
        </Txt>
      </Card>
    </View>
  );
}

function Shortcut({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        height: 72,
        borderRadius: 22,
        borderWidth: stroke.line,
        borderBottomWidth: pressed ? stroke.line : stroke.lift,
        borderColor: c.border,
        backgroundColor: c.surface,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        transform: [{ translateY: pressed ? 3 : 0 }],
      })}>
      <Icon name={icon} size={22} color={c.text} />
      <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 12, color: c.text }} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

