import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { petMood, PetView } from '@/components/pet';
import { Badge, Button, Card, ProgressBar, Row, Screen, Txt } from '@/components/ui';
import { challengeOfDay } from '@/content/questions';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { itemById, slotId, ZONES } from '@/game/catalog';
import { daysTogether } from '@/game/dates';
import { coupleLevel, PET_STAGES, stageProgress } from '@/game/rules';
import { useT } from '@/i18n';
import { fonts, radius, space, useColors } from '@/theme';

export default function Home() {
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { state, me, partner, myName, partnerName, today, streak } = useCouple();
  const coupleId = useApp((s) => s.coupleId) ?? '';
  const publish = useApp((s) => s.publish);
  const [touchSent, setTouchSent] = useState(false);

  const pet = state.pet!;
  const stage = stageProgress(pet.xp);
  const nextStage = PET_STAGES.find((s) => s.minXp === stage.nextAt)?.stage;
  const level = coupleLevel(state.earned);
  const together = state.startedOn ? daysTogether(state.startedOn, today) : 0;
  const answeredToday = !!state.answers[today]?.[me];
  const partnerAnsweredToday = !!(partner && state.answers[today]?.[partner]);
  const challenge = challengeOfDay(coupleId, today);
  const challengeDone = !!state.challenges[today];
  const lastFromPartner = state.lastEvent && state.lastEvent.by === partner ? state.lastEvent.id : null;

  const streakText = streak.doneToday
    ? t.home.streakDone
    : streak.usingLifesaver
      ? t.home.streakLifesaver
      : streak.atRisk
        ? t.home.streakRisk
        : t.home.streakStart;

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <Txt variant="h2">{fmt(t.home.greeting, { name: myName })}</Txt>
          <Txt variant="muted">
            {fmt(t.home.daysTogether, { n: together })} · {partnerName} 💛
          </Txt>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Badge label={fmt(t.home.level, { n: level.level })} />
          <Txt variant="bodyBold">✨ {state.chispas}</Txt>
        </View>
      </Row>

      {/* Mascota */}
      <Card style={{ alignItems: 'center' }}>
        <PetView pet={pet} size={150} bounceKey={lastFromPartner} />
        <Txt variant="h2">{pet.name ?? t.pet.unnamed}</Txt>
        <Txt variant="muted">
          {t.pet.stages[stage.stage]}
          {nextStage ? ` · ${fmt(t.pet.nextStage, { stage: t.pet.stages[nextStage] })}` : ''}
        </Txt>
        <View style={{ width: '100%' }}>
          <ProgressBar value={stage.progress} color={c.lavender} height={6} />
        </View>
        <Txt center>{t.pet.mood[petMood(pet)]}</Txt>
        <View style={{ width: '100%', gap: space.sm, marginTop: space.xs }}>
          {(['carino', 'conversacion', 'diversion'] as const).map((bar) => (
            <View key={bar} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt variant="small">{t.pet.bars[bar]}</Txt>
                <Txt variant="small">{Math.round(pet[bar])}%</Txt>
              </Row>
              <ProgressBar
                value={pet[bar] / 100}
                color={bar === 'carino' ? c.primary : bar === 'conversacion' ? c.lavender : c.sage}
              />
            </View>
          ))}
        </View>
      </Card>

      {/* Te echo de menos */}
      <Button
        title={touchSent ? t.home.touchSent : `💗 ${t.home.missYou}`}
        onPress={async () => {
          await publish({ type: 'touch' });
          setTouchSent(true);
          setTimeout(() => setTouchSent(false), 1800);
        }}
      />

      {/* Racha */}
      <Card tone="primary">
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt variant="h3">🔥 {t.home.streak}</Txt>
          <Txt variant="h2" color={c.primary}>
            {fmt(t.home.streakDays, { n: streak.days })}
          </Txt>
        </Row>
        <Txt>{streakText}</Txt>
      </Card>

      {/* Pregunta del día */}
      <Card tone="lavender" onPress={() => router.navigate('/question')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt variant="h3">💬 {t.home.questionCta}</Txt>
          <Txt variant="small">{answeredToday ? t.home.questionAnswered : t.home.questionPending}</Txt>
        </Row>
        {!answeredToday && partnerAnsweredToday ? (
          <Txt>{fmt(t.question.partnerAnswered, { name: partnerName })}</Txt>
        ) : null}
      </Card>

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

      {/* Hogar */}
      <Card onPress={() => router.push('/shop')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt variant="h3">🏡 {t.home.decorate}</Txt>
          <Txt variant="small">›</Txt>
        </Row>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {ZONES.filter((z) => level.level >= z.minLevel).flatMap((z) =>
            Array.from({ length: z.slots }, (_, i) => {
              const item = state.placed[slotId(z.id, i)];
              return (
                <View
                  key={slotId(z.id, i)}
                  style={{ width: 44, height: 44, borderRadius: radius.sm, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 24, fontFamily: fonts.body }}>{item ? itemById(item)?.emoji : ''}</Text>
                </View>
              );
            }),
          )}
        </View>
      </Card>
    </Screen>
  );
}
