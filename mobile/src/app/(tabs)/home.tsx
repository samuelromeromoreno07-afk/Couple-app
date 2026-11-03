import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Avatar } from '@/components/couple';
import { Icon, type IconName } from '@/components/icons';
import { petMood } from '@/components/pet';
import { Room } from '@/components/room';
import { Button, Card, Em, IconButton, Row, Screen, Txt } from '@/components/ui';
import { challengeOfDay, questionOfDay } from '@/content/questions';
import { TOUCH_EMOJI } from '@/content/touches';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { slotId } from '@/game/catalog';
import { daysBetween, daysTogether, toDayKey } from '@/game/dates';
import { distanceStatus } from '@/game/distance';
import { coupleLevel, stageProgress } from '@/game/rules';
import type { CareAction, TouchKind } from '@/game/types';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, radius, softShadow, useColors } from '@/theme';

const CARE: { action: CareAction; icon: IconName }[] = [
  { action: 'comer', icon: 'food' },
  { action: 'banar', icon: 'bath' },
  { action: 'jugar', icon: 'ball' },
  { action: 'dormir', icon: 'moon' },
];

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
  const question = questionOfDay(coupleId, today);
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
  const hour = new Date().getHours();
  const greeting = hour < 13 ? t.home.morning : hour < 21 ? t.home.afternoon : t.home.evening;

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
    <Screen contentStyle={{ gap: 18 }}>
      {/* Cabecera */}
      <Row style={{ justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.tabs.us} onPress={() => router.navigate('/us')} style={{ flexDirection: 'row' }}>
          <Avatar name={myName} mood={state.moods[today]?.[me]} tone="primary" size={38} />
          <View style={{ marginLeft: -10 }}>
            <Avatar name={partnerName} mood={partner ? state.moods[today]?.[partner] : undefined} tone="lavender" size={38} />
          </View>
        </Pressable>
        <Row>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.surface, borderWidth: 1, borderColor: c.hairline, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 }}>
            <Icon name="sparkle" size={14} color={c.accent} fill={c.accentSoft} strokeWidth={1.8} />
            <Text style={{ fontFamily: fonts.mono, fontSize: 13, color: c.text }}>{state.chispas}</Text>
          </View>
          <IconButton label={t.settings.title} icon={<Icon name="settings" size={18} color={c.text} strokeWidth={1.8} />} onPress={() => router.push('/settings')} size={38} />
        </Row>
      </Row>

      {/* Saludo editorial */}
      <View style={{ gap: 8 }}>
        <Txt variant="label">
          {fmt(t.home.dayLabel, { n: together })} · {myName} & {partnerName}
        </Txt>
        <Txt variant="title">
          {greeting}, <Em>{myName}</Em>
        </Txt>
      </View>

      {/* La habitación */}
      <Room
        pet={pet}
        items={items}
        bubble={bubble}
        name={petName}
        stageLabel={`${t.pet.stages[stage.stage]} · ${fmt(t.home.level, { n: level.level })}`}
        stageProgress={stage.progress}
        bounceKey={fromPartner?.id ?? null}
        height={280}
      />

      {/* Cuidados */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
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
              style={({ pressed }) => ({ alignItems: 'center', gap: 6, width: 72, opacity: pressed ? 0.75 : 1 })}>
              <View
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 29,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: mine ? c.mint : c.surface,
                  borderWidth: 1,
                  borderColor: mine ? c.mint : c.hairline,
                  ...(mine ? {} : softShadow),
                }}>
                <Icon name={mine ? 'check' : icon} size={22} color={mine ? BLOCK_TEXT : c.text} strokeWidth={1.8} />
                {theirs ? <View style={{ position: 'absolute', top: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: c.lilacDeep, borderWidth: 2, borderColor: c.background }} /> : null}
              </View>
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: c.textMuted }}>{t.care.actions[action]}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Cifras, como en Ethos */}
      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border, paddingVertical: 16 }}>
        <Stat big={String(streak.days)} label={t.home.streakLabel} />
        <Stat big={String(state.chispas)} label={t.home.chispas} />
        <Stat big={String(touchesToday)} label={t.home.touchesLabel} />
      </View>
      <Txt variant="muted">{streakText}</Txt>

      {/* Pregunta del día */}
      <Card tone="lilac" onPress={() => router.navigate('/question')} style={{ gap: 12, padding: 22 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt variant="label">{t.question.title}</Txt>
          <Txt variant="label">{answeredToday ? t.home.questionAnswered : partnerAnsweredToday ? fmt(t.home.partnerAnsweredShort, { name: partnerName }) : t.home.questionPending}</Txt>
        </Row>
        <Text style={{ fontFamily: fonts.title, fontSize: 25, lineHeight: 31, color: BLOCK_TEXT }}>{locale === 'en' ? question.en : question.es}</Text>
        <Row gap={6}>
          <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 15, color: BLOCK_TEXT }}>{answeredToday ? t.home.seeAnswers : t.question.send}</Text>
          <Icon name="send" size={14} color={BLOCK_TEXT} strokeWidth={1.8} />
        </Row>
      </Card>

      {/* Regalo diario y distancia / cuenta atrás */}
      <Row gap={12} style={{ alignItems: 'stretch' }}>
        <MiniCard
          tone="butter"
          label={t.dailyGift.title}
          big={gift !== undefined ? `+${gift}` : t.dailyGift.open}
          sub={gift !== undefined ? t.dailyGift.comeBack : t.home.chispas}
          onPress={gift === undefined ? () => publish({ type: 'daily_gift' }) : undefined}
        />
        {meetIn >= 0 ? (
          <MiniCard tone="sky" label={t.us.meetTitle} big={String(meetIn)} sub={meetIn === 0 ? t.us.meetToday : t.us.daysToMeet} onPress={() => router.navigate('/us')} />
        ) : (
          <MiniCard
            tone="sky"
            label={t.us.distance}
            big={dist.kind === 'km' ? `${dist.km} km` : dist.kind === 'near' ? '< 1 km' : '—'}
            sub={dist.kind === 'off' ? t.distance.enable : dist.kind === 'paused' ? t.distance.paused : partnerName}
            onPress={() => router.navigate('/us')}
          />
        )}
      </Row>

      {/* Cariño en un toque */}
      <Txt variant="label">{t.touches.title}</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 6, paddingRight: 16 }}>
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
              height: 42,
              borderRadius: radius.pill,
              borderWidth: 1,
              borderColor: sent === kind ? c.accent : c.border,
              backgroundColor: sent === kind ? c.accent : c.surface,
              opacity: pressed ? 0.8 : 1,
            })}>
            <Text style={{ fontSize: 16 }}>{TOUCH_EMOJI[kind]}</Text>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: sent === kind ? '#FFF6F0' : c.text }}>{sent === kind ? t.touches.sent : t.touches.kinds[kind]}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Reto del día */}
      <Card tone="coral" style={{ gap: 10, padding: 22 }}>
        <Txt variant="label">{t.home.challenge}</Txt>
        <Text style={{ fontFamily: fonts.title, fontSize: 22, lineHeight: 28, color: BLOCK_TEXT }}>{locale === 'en' ? challenge.en : challenge.es}</Text>
        {challengeDone ? (
          <Row gap={6}>
            <Icon name="check" size={16} color={BLOCK_TEXT} />
            <Txt variant="bodyBold">{t.home.challengeCompleted}</Txt>
          </Row>
        ) : (
          <Button small title={t.home.challengeDone} onPress={() => publish({ type: 'challenge_done', challengeId: challenge.id })} style={{ alignSelf: 'flex-start' }} />
        )}
      </Card>

      {/* Accesos */}
      <View style={{ gap: 0, borderTopWidth: 1, borderColor: c.border }}>
        <LinkRow icon="home" label={t.home.decorate} onPress={() => router.push('/shop')} />
        <LinkRow icon="hanger" label={t.wardrobe.tab} onPress={() => router.push({ pathname: '/shop', params: { tab: 'mascota' } })} />
        <LinkRow icon="phone" label={t.widgets.title} onPress={() => router.push('/widgets')} />
      </View>
    </Screen>
  );
}

function Stat({ big, label }: { big: string; label: string }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={{ fontFamily: fonts.title, fontSize: 32, lineHeight: 36, color: c.text }}>{big}</Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 12, color: c.textMuted }} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function MiniCard({ label, big, sub, tone, onPress }: { label: string; big: string; sub: string; tone: 'butter' | 'sky'; onPress?: () => void }) {
  return (
    <View style={{ flex: 1 }}>
      <Card tone={tone} onPress={onPress} style={{ height: 128, justifyContent: 'space-between' }}>
        <Txt variant="label" numberOfLines={1}>
          {label}
        </Txt>
        <Text style={{ fontFamily: fonts.title, fontSize: 30, lineHeight: 34, color: BLOCK_TEXT }} numberOfLines={1} adjustsFontSizeToFit>
          {big}
        </Text>
        <Txt variant="small" numberOfLines={1}>
          {sub}
        </Txt>
      </Card>
    </View>
  );
}

function LinkRow({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderColor: c.border, opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={20} color={c.text} strokeWidth={1.8} />
      <Text style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 16, color: c.text }}>{label}</Text>
      <Text style={{ fontFamily: fonts.title, fontSize: 20, color: c.textMuted }}>→</Text>
    </Pressable>
  );
}
