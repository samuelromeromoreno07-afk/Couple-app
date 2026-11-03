import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Avatar } from '@/components/couple';
import { Icon } from '@/components/icons';
import { Badge, Button, Card, Chip, Input, ProgressBar, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { gameScore, GAMES } from '@/content/games';
import { questionById, questionOfDay, type QuestionCategory } from '@/content/questions';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { daysBetween } from '@/game/dates';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, radius, stroke, useColors } from '@/theme';

const REACTIONS = ['❤️', '😂', '😍', '🥹', '😮', '🔥'];
const GAME_TONES = ['coral', 'lilac', 'mint', 'sky'] as const;

export default function QuestionScreen() {
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { state, me, partner, myName, partnerName, today } = useCouple();
  const coupleId = useApp((s) => s.coupleId) ?? '';
  const premium = useApp((s) => s.premium);
  const publish = useApp((s) => s.publish);
  const [text, setText] = useState('');

  const q = questionOfDay(coupleId, today);
  const todays = state.answers[today] ?? {};
  const mine = todays[me];
  const theirs = partner ? todays[partner] : undefined;
  const qText = (id: string) => {
    const found = questionById(id);
    return found ? (locale === 'en' ? found.en : found.es) : '';
  };
  const history = Object.entries(state.answers)
    .filter(([day]) => day !== today)
    .sort(([a], [b]) => daysBetween(a, b))
    .slice(0, 30);
  const dateLabel = new Date().toLocaleDateString(locale === 'en' ? 'en-GB' : 'es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Txt variant="title">{t.tabs.question}</Txt>
        <Txt variant="label" color={c.textMuted}>
          {dateLabel}
        </Txt>
      </Row>

      {/* Pregunta como un ticket */}
      <View style={{ marginTop: 10 }}>
        <Card tone="lilac" style={{ paddingTop: 26, gap: 12, borderRadius: 30 }}>
          <Txt variant="h2" style={{ fontSize: 28, lineHeight: 33 }}>
            {locale === 'en' ? q.en : q.es}
          </Txt>
          <Row gap={6}>
            <Icon name="clock" size={16} color={BLOCK_TEXT} />
            <Txt variant="small">{t.question.newTomorrow}</Txt>
          </Row>
        </Card>
        <View style={{ position: 'absolute', top: -12, left: 18, backgroundColor: c.coral, borderWidth: stroke.line, borderColor: c.border, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 3 }}>
          <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 12, letterSpacing: 0.8, color: BLOCK_TEXT }}>{t.question.title.toUpperCase()}</Text>
        </View>
      </View>

      {/* Mi respuesta */}
      {mine ? (
        <Bubble side="right" who={t.common.you} name={myName} tone="surface" text={mine.text} />
      ) : (
        <View style={{ gap: 10 }}>
          <Input label={t.question.yourAnswer} value={text} onChangeText={setText} placeholder={t.question.placeholder} multiline maxLength={1000} />
          <Button
            title={fmt(t.question.sendAndSee, { name: partnerName })}
            disabled={!text.trim()}
            onPress={async () => {
              await publish({ type: 'answer', questionId: q.id, text: text.trim() });
              setText('');
            }}
          />
        </View>
      )}

      {/* Respuesta de la pareja */}
      {theirs ? (
        mine ? (
          <Bubble side="left" who={partnerName} name={partnerName} tone="butter" text={theirs.text} />
        ) : (
          <Card tone="butter" style={{ maxWidth: '86%', borderBottomLeftRadius: 8 }}>
            <Row gap={8}>
              <Avatar name={partnerName} tone="lavender" size={28} />
              <Txt variant="label">{fmt(t.question.partnerAnswered, { name: partnerName })}</Txt>
            </Row>
            <Row gap={10}>
              <Icon name="lock" size={20} color={BLOCK_TEXT} />
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ height: 10, borderRadius: 5, backgroundColor: '#E9D3B5', width: '92%' }} />
                <View style={{ height: 10, borderRadius: 5, backgroundColor: '#E9D3B5', width: '60%' }} />
              </View>
            </Row>
          </Card>
        )
      ) : (
        <Card tone="alt">
          <Txt variant="muted">{fmt(t.question.waitingPartner, { name: partnerName })}</Txt>
        </Card>
      )}

      {mine && theirs ? (
        <Row style={{ flexWrap: 'wrap' }}>
          <Txt variant="bodyBold">{t.question.react}</Txt>
          {REACTIONS.map((e) => {
            const selected = state.reactions[today]?.[me] === e;
            return (
              <Pressable
                key={e}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => publish({ type: 'answer_react', answerDay: today, emoji: e })}
                style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.border, backgroundColor: selected ? c.coral : c.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 20 }}>{e}</Text>
              </Pressable>
            );
          })}
          {partner && state.reactions[today]?.[partner] ? (
            <Txt variant="small">{fmt(t.question.reacted, { name: partnerName, emoji: state.reactions[today][partner] })}</Txt>
          ) : null}
        </Row>
      ) : null}

      <Card tone="ink" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Icon name="sparkle" size={26} color={c.onInk} fill={c.butter} />
        <View style={{ flex: 1 }}>
          <Txt variant="h3" color={c.onInk}>
            {t.question.reward}
          </Txt>
          <Txt variant="small" color={c.onInk}>
            {t.question.rewardSub}
          </Txt>
        </View>
      </Card>

      {/* Juegos */}
      <SectionTitle>{t.games.title}</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {GAMES.map((g, i) => {
          const score = partner ? gameScore(g, state.games, me, partner) : null;
          const locked = g.premium && !premium;
          return (
            <View key={g.id} style={{ width: '47.9%' }}>
              <Card
                tone={GAME_TONES[i % GAME_TONES.length]}
                style={{ height: 136, justifyContent: 'space-between', borderRadius: 26, padding: 14 }}
                onPress={() => (locked ? router.push('/premium') : router.push({ pathname: '/game/[id]', params: { id: g.id } }))}>
                <Txt variant="h3" numberOfLines={3}>
                  {g.name[locale]}
                </Txt>
                {score ? (
                  <View style={{ gap: 6 }}>
                    <Txt variant="small">
                      {fmt(t.games.progress, { done: score.mine, total: score.total })}
                      {score.both > 0 && g.scoring === 'match' ? ` · ${score.matches}/${score.both}` : ''}
                    </Txt>
                    <ProgressBar value={score.mine / score.total} color={BLOCK_TEXT} height={9} />
                  </View>
                ) : null}
              </Card>
              {g.premium ? (
                <View style={{ position: 'absolute', top: -9, right: 12 }}>
                  <Badge label={t.common.premium} />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      <SectionTitle right={!premium ? <Badge label={t.common.premium} /> : null}>{t.question.categories}</SectionTitle>
      <Row style={{ flexWrap: 'wrap' }}>
        {(['picante', 'futuro', 'recuerdos'] as QuestionCategory[]).map((cat) => (
          <Chip key={cat} label={t.question.cats[cat]} onPress={() => (premium ? router.push({ pathname: '/questions/[cat]', params: { cat } }) : router.push('/premium'))} />
        ))}
      </Row>

      <SectionTitle>{t.question.history}</SectionTitle>
      {history.length === 0 ? <Txt variant="muted">{t.question.noHistory}</Txt> : null}
      {history.map(([day, answers]) => {
        const my = answers[me];
        const their = partner ? answers[partner] : undefined;
        const questionId = my?.questionId ?? their?.questionId ?? '';
        return (
          <Card key={day}>
            <Txt variant="label" color={c.textMuted}>
              {day.split('-').reverse().join('/')}
            </Txt>
            <Txt variant="h3">{qText(questionId)}</Txt>
            {my ? (
              <Txt>
                <Txt variant="bodyBold">{t.common.you}: </Txt>
                {my.text}
              </Txt>
            ) : null}
            {their ? (
              <Txt>
                <Txt variant="bodyBold">{partnerName}: </Txt>
                {my ? their.text : '🔒'}
              </Txt>
            ) : null}
            {state.reactions[day] ? <Txt variant="small">{Object.values(state.reactions[day]).join(' ')}</Txt> : null}
          </Card>
        );
      })}
    </Screen>
  );
}

function Bubble({ side, who, name, tone, text }: { side: 'left' | 'right'; who: string; name: string; tone: 'surface' | 'butter'; text: string }) {
  return (
    <Card
      tone={tone}
      style={[
        { maxWidth: '86%', gap: 6 },
        side === 'right' ? { alignSelf: 'flex-end', borderBottomRightRadius: 8 } : { alignSelf: 'flex-start', borderBottomLeftRadius: 8 },
      ]}>
      <Row gap={8}>
        {side === 'left' ? <Avatar name={name} tone="lavender" size={26} /> : null}
        <Txt variant="label">{who}</Txt>
      </Row>
      <Txt>{text}</Txt>
    </Card>
  );
}
