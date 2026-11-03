import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Badge, Button, Card, Chip, Input, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { gameScore, GAMES } from '@/content/games';
import { questionById, questionOfDay, type QuestionCategory } from '@/content/questions';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { daysBetween } from '@/game/dates';
import { useT } from '@/i18n';
import { radius, space, useColors } from '@/theme';

const REACTIONS = ['❤️', '😂', '😍', '🥹', '😮', '🔥'];

export default function QuestionScreen() {
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { state, me, partner, partnerName, today } = useCouple();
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
    .slice(0, 60);

  return (
    <Screen>
      <Txt variant="title">{t.question.title}</Txt>
      <Card tone="lavender">
        <Txt variant="h2">{locale === 'en' ? q.en : q.es}</Txt>
      </Card>

      {mine ? (
        <Card>
          <Txt variant="small" color={c.textMuted}>
            {t.common.you}
          </Txt>
          <Txt>{mine.text}</Txt>
        </Card>
      ) : (
        <View style={{ gap: space.sm }}>
          <Input value={text} onChangeText={setText} placeholder={t.question.placeholder} multiline maxLength={1000} />
          <Button
            title={t.question.send}
            disabled={!text.trim()}
            onPress={async () => {
              await publish({ type: 'answer', questionId: q.id, text: text.trim() });
              setText('');
            }}
          />
        </View>
      )}

      <Card tone={mine && theirs ? 'primary' : 'alt'}>
        <Txt variant="small" color={c.textMuted}>
          {partnerName}
        </Txt>
        {theirs ? (
          mine ? (
            <Txt>{theirs.text}</Txt>
          ) : (
            <Txt>{fmt(t.question.locked, { name: partnerName })}</Txt>
          )
        ) : (
          <Txt variant="muted">{fmt(t.question.waitingPartner, { name: partnerName })}</Txt>
        )}
        {mine && theirs && partner && state.reactions[today]?.[partner] ? (
          <Txt variant="small">{fmt(t.question.reacted, { name: partnerName, emoji: state.reactions[today][partner] })}</Txt>
        ) : null}
      </Card>

      {mine && theirs ? (
        <Row style={{ flexWrap: 'wrap' }}>
          <Txt variant="bodyBold">{t.question.react}</Txt>
          {REACTIONS.map((e) => {
            const selected = state.reactions[today]?.[me] === e;
            return (
              <Pressable
                key={e}
                onPress={() => publish({ type: 'answer_react', answerDay: today, emoji: e })}
                style={{ padding: 6, borderRadius: radius.pill, backgroundColor: selected ? c.primarySoft : 'transparent' }}>
                <Text style={{ fontSize: 24 }}>{e}</Text>
              </Pressable>
            );
          })}
        </Row>
      ) : null}

      {/* Juegos para dos (estilo Couple Joy) */}
      <SectionTitle>🎲 {t.games.title}</SectionTitle>
      <Txt variant="muted">{t.games.subtitle}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {GAMES.map((g) => {
          const score = partner ? gameScore(g, state.games, me, partner) : null;
          const locked = g.premium && !premium;
          return (
            <View key={g.id} style={{ width: '48.5%' }}>
              <Card
                tone={locked ? 'alt' : 'surface'}
                style={{ minHeight: 150 }}
                onPress={() => (locked ? router.push('/premium') : router.push({ pathname: '/game/[id]', params: { id: g.id } }))}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 30 }}>{g.emoji}</Text>
                  {g.premium ? <Badge label={t.common.premium} /> : null}
                </Row>
                <Txt variant="bodyBold">{g.name[locale]}</Txt>
                {score ? (
                  <Txt variant="small" color={c.textMuted}>
                    {fmt(t.games.progress, { done: score.mine, total: score.total })}
                    {score.both > 0 && g.scoring === 'match' ? ` · ${score.matches}💞` : ''}
                  </Txt>
                ) : null}
              </Card>
            </View>
          );
        })}
      </View>

      <SectionTitle right={!premium ? <Badge label={t.common.premium} /> : null}>{t.question.categories}</SectionTitle>
      <Txt variant="muted">{t.question.categoriesSubtitle}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {(['picante', 'futuro', 'recuerdos'] as QuestionCategory[]).map((cat) => (
          <Chip key={cat} label={t.question.cats[cat]} onPress={() => router.push('/premium')} />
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
            <Txt variant="small" color={c.textMuted}>
              {day.split('-').reverse().join('/')}
            </Txt>
            <Txt variant="bodyBold">{qText(questionId)}</Txt>
            {my ? <Txt>• {t.common.you}: {my.text}</Txt> : null}
            {their ? <Txt>• {partnerName}: {my ? their.text : '🔒'}</Txt> : null}
            {state.reactions[day] ? <Txt variant="small">{Object.values(state.reactions[day]).join(' ')}</Txt> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
