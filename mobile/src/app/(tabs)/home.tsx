import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Avatar } from '@/components/couple';
import { petMood, PetView } from '@/components/pet';
import { Badge, Button, Card, ProgressBar, Row, Screen, Txt } from '@/components/ui';
import { challengeOfDay } from '@/content/questions';
import { TOUCH_EMOJI } from '@/content/touches';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { itemById, slotId } from '@/game/catalog';
import { daysBetween, daysTogether, toDayKey } from '@/game/dates';
import { distanceStatus } from '@/game/distance';
import { coupleLevel, stageProgress } from '@/game/rules';
import type { CareAction, TouchKind } from '@/game/types';
import { useT } from '@/i18n';
import { fonts, radius, space, useColors } from '@/theme';

const CARE: { action: CareAction; emoji: string }[] = [
  { action: 'comer', emoji: '🍓' },
  { action: 'banar', emoji: '🛁' },
  { action: 'jugar', emoji: '🎾' },
  { action: 'dormir', emoji: '🌙' },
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
  const challenge = challengeOfDay(coupleId, today);
  const challengeDone = !!state.challenges[today];
  const lastFromPartner = state.lastEvent && state.lastEvent.by === partner ? state.lastEvent.id : null;
  const careToday = state.care[today] ?? {};
  const touchesToday = state.notes.filter((n) => n.kind === 'touch' && toDayKey(new Date(n.at)) === today).length;
  const gift = state.dailyGifts[today]?.[me];
  const dist = distanceStatus(state.distance, me, partner);
  const meetIn = state.meetOn ? daysBetween(today, state.meetOn) : -1;

  const streakText = streak.doneToday
    ? t.home.streakDone
    : streak.usingLifesaver
      ? t.home.streakLifesaver
      : streak.atRisk
        ? t.home.streakRisk
        : t.home.streakStart;

  return (
    <Screen>
      {/* Pareja: avatares con el ánimo de hoy, como en Couple Joy */}
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Badge label={fmt(t.home.level, { n: level.level })} />
        <Txt variant="bodyBold">✨ {state.chispas}</Txt>
      </Row>
      <Pressable onPress={() => router.navigate('/us')} style={{ alignItems: 'center', gap: space.xs }}>
        <Row gap={space.md}>
          <Avatar name={myName} mood={state.moods[today]?.[me]} tone="primary" />
          <Text style={{ fontSize: 26 }}>💞</Text>
          <Avatar name={partnerName} mood={partner ? state.moods[today]?.[partner] : undefined} tone="lavender" />
        </Row>
        <Txt variant="h3">
          {myName} & {partnerName}
        </Txt>
        <Txt variant="muted">{fmt(t.home.daysTogether, { n: together })}</Txt>
      </Pressable>

      {/* La mascota en su habitación */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <View style={{ backgroundColor: c.surfaceAlt, paddingTop: space.md, alignItems: 'center' }}>
          <Row gap={space.sm} style={{ minHeight: 34 }}>
            {Array.from({ length: 6 }, (_, i) => {
              const id = state.placed[slotId('habitacion', i)];
              return id ? (
                <Text key={i} style={{ fontSize: 28 }}>
                  {itemById(id)?.emoji}
                </Text>
              ) : null;
            })}
          </Row>
          <PetView pet={pet} size={140} bounceKey={lastFromPartner} />
          {/* Suelo */}
          <View style={{ alignSelf: 'stretch', height: 16, backgroundColor: c.border }} />
        </View>
        <View style={{ padding: space.md, gap: space.sm }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <Txt variant="h2">{petName}</Txt>
              <Txt variant="muted">{t.pet.stages[stage.stage]}</Txt>
            </View>
            <Button
              variant="secondary"
              title={`👒 ${t.wardrobe.tab}`}
              onPress={() => router.push({ pathname: '/shop', params: { tab: 'mascota' } })}
              style={{ minHeight: 40, paddingHorizontal: space.md }}
            />
          </Row>
          <ProgressBar value={stage.progress} color={c.lavender} height={6} />
          <Txt>{t.pet.mood[petMood(pet)]}</Txt>
          <Row gap={space.sm}>
            {(['carino', 'conversacion', 'diversion'] as const).map((bar) => (
              <View key={bar} style={{ flex: 1, gap: 4 }}>
                <Txt variant="small">
                  {bar === 'carino' ? '💗' : bar === 'conversacion' ? '💬' : '🎈'} {t.pet.bars[bar]}
                </Txt>
                <ProgressBar
                  value={pet[bar] / 100}
                  color={bar === 'carino' ? c.primary : bar === 'conversacion' ? c.lavender : c.sage}
                />
              </View>
            ))}
          </Row>
        </View>
      </Card>

      {/* Cuidados */}
      <Txt variant="h3">{fmt(t.care.title, { name: petName })}</Txt>
      <Row style={{ justifyContent: 'space-between' }}>
        {CARE.map(({ action, emoji }) => {
          const who = careToday[action] ?? [];
          const mine = who.includes(me);
          return (
            <Pressable
              key={action}
              disabled={mine}
              onPress={() => publish({ type: 'pet_care', action })}
              style={({ pressed }) => ({ alignItems: 'center', gap: 4, opacity: pressed ? 0.7 : 1 })}>
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: mine ? c.sageSoft : c.surface,
                  borderWidth: 2,
                  borderColor: mine ? c.sage : c.border,
                }}>
                <Text style={{ fontSize: 28 }}>{mine ? '✓' : emoji}</Text>
              </View>
              <Txt variant="small">{t.care.actions[action]}</Txt>
              {partner && who.includes(partner) ? <Text style={{ fontSize: 10 }}>💜</Text> : null}
            </Pressable>
          );
        })}
      </Row>

      {/* Love bombs */}
      <Txt variant="h3">{t.touches.title}</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {(Object.keys(TOUCH_EMOJI) as TouchKind[]).map((kind) => (
          <Pressable
            key={kind}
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
              paddingVertical: 10,
              borderRadius: radius.pill,
              backgroundColor: sent === kind ? c.primary : c.primarySoft,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            })}>
            <Text style={{ fontSize: 18 }}>{TOUCH_EMOJI[kind]}</Text>
            <Text style={{ fontFamily: fonts.bodyBold, color: sent === kind ? c.primaryText : c.text }}>
              {sent === kind ? t.touches.sent : t.touches.kinds[kind]}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <Txt variant="muted">{fmt(t.touches.today, { n: touchesToday })}</Txt>

      {/* Mosaico tipo widgets */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <Tile tone="primary" title={`🔥 ${t.home.streak}`} big={String(streak.days)} sub={streakText} />
        <Tile
          tone="lavender"
          title={`💬 ${t.home.questionCta}`}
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
          tone="sage"
          title={`🎁 ${t.dailyGift.title}`}
          big={gift !== undefined ? `+${gift}` : '🎁'}
          sub={gift !== undefined ? t.dailyGift.comeBack : t.dailyGift.open}
          onPress={gift === undefined ? () => publish({ type: 'daily_gift' }) : undefined}
        />
        {meetIn >= 0 ? (
          <Tile
            tone="alt"
            title={`⏳ ${t.us.meetTitle}`}
            big={String(meetIn)}
            sub={meetIn === 0 ? t.us.meetToday : fmt(t.us.meetIn, { n: meetIn })}
            onPress={() => router.navigate('/us')}
          />
        ) : (
          <Tile
            tone="alt"
            title={`📍 ${t.us.distance}`}
            big={dist.kind === 'km' ? `${dist.km} km` : dist.kind === 'near' ? '💞' : '—'}
            sub={dist.kind === 'off' ? t.distance.enable : dist.kind === 'paused' ? t.distance.paused : ''}
            onPress={() => router.navigate('/us')}
          />
        )}
      </View>

      {/* Reto del día */}
      <Card tone="sage">
        <Txt variant="h3">🎯 {t.home.challenge}</Txt>
        <Txt>{locale === 'en' ? challenge.en : challenge.es}</Txt>
        {challengeDone ? (
          <Txt variant="bodyBold">{t.home.challengeCompleted}</Txt>
        ) : (
          <Button variant="secondary" title={t.home.challengeDone} onPress={() => publish({ type: 'challenge_done', challengeId: challenge.id })} />
        )}
      </Card>

      <Row>
        <Button style={{ flex: 1 }} variant="secondary" title={`🏡 ${t.home.decorate}`} onPress={() => router.push('/shop')} />
        <Button style={{ flex: 1 }} variant="secondary" title={`📱 ${t.widgets.cta}`} onPress={() => router.push('/widgets')} />
      </Row>
    </Screen>
  );
}

function Tile({
  title,
  big,
  sub,
  tone,
  onPress,
}: {
  title: string;
  big: string;
  sub: string;
  tone: 'primary' | 'lavender' | 'sage' | 'alt';
  onPress?: () => void;
}): ReactNode {
  const c = useColors();
  return (
    <View style={{ width: '48.5%' }}>
      <Card tone={tone} onPress={onPress} style={{ minHeight: 132, justifyContent: 'space-between' }}>
        <Txt variant="small" style={{ fontFamily: fonts.bodyBold }} numberOfLines={1}>
          {title}
        </Txt>
        <Text style={{ fontFamily: fonts.titleBold, fontSize: 34, color: c.text }} numberOfLines={1}>
          {big}
        </Text>
        <Txt variant="small" numberOfLines={2}>
          {sub}
        </Txt>
      </Card>
    </View>
  );
}
