import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Button, Card, Chip, Input, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { questionById, questionOfDay, type QuestionCategory } from '@/content/questions';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { daysBetween } from '@/game/dates';
import { useT } from '@/i18n';
import { space, useColors } from '@/theme';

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
      </Card>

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
          </Card>
        );
      })}
    </Screen>
  );
}
