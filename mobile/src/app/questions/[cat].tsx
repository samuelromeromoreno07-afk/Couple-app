import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/icons';
import { Button, Card, IconButton, Input, Row, Screen, Txt } from '@/components/ui';
import { QUESTIONS, type QuestionCategory } from '@/content/questions';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { BLOCK_TEXT, useColors } from '@/theme';

const TONE: Record<Exclude<QuestionCategory, 'diaria'>, 'coral' | 'sky' | 'butter'> = { picante: 'coral', futuro: 'sky', recuerdos: 'butter' };

/** Preguntas extra por categoría (Premium). La respuesta del otro se ve al contestar. */
export default function ExtraQuestions() {
  const { cat } = useLocalSearchParams<{ cat: Exclude<QuestionCategory, 'diaria'> }>();
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { state, me, partner, partnerName } = useCouple();
  const publish = useApp((s) => s.publish);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const questions = QUESTIONS.filter((q) => q.cat === cat);
  const answered = questions.filter((q) => state.extraAnswers[q.id]?.[me]).length;

  return (
    <Screen edges={['top', 'bottom']}>
      <Row style={{ justifyContent: 'space-between' }}>
        <IconButton label={t.common.back} icon={<Icon name="back" color={c.text} />} onPress={() => router.back()} />
        <Txt variant="label">{fmt(t.extra.done, { n: `${answered}/${questions.length}` })}</Txt>
      </Row>
      <Txt variant="title">{t.question.cats[cat]}</Txt>
      {questions.map((q) => {
        const a = state.extraAnswers[q.id] ?? {};
        const mine = a[me];
        const theirs = partner ? a[partner] : undefined;
        return (
          <Card key={q.id} tone={TONE[cat]} style={{ gap: 10 }}>
            <Txt variant="h3">{locale === 'en' ? q.en : q.es}</Txt>
            {mine ? (
              <View style={{ gap: 6 }}>
                <Txt>
                  <Txt variant="bodyBold">{t.common.you}: </Txt>
                  {mine.text}
                </Txt>
                <Txt>
                  <Txt variant="bodyBold">{partnerName}: </Txt>
                  {theirs ? theirs.text : fmt(t.extra.waiting, { name: partnerName })}
                </Txt>
              </View>
            ) : (
              <>
                {theirs ? (
                  <Row gap={6}>
                    <Icon name="lock" size={16} color={BLOCK_TEXT} />
                    <Txt variant="small">{fmt(t.extra.locked, { name: partnerName })}</Txt>
                  </Row>
                ) : null}
                <Input value={drafts[q.id] ?? ''} onChangeText={(v) => setDrafts({ ...drafts, [q.id]: v })} placeholder={t.question.placeholder} maxLength={1000} />
                <Button
                  small
                  title={t.extra.answer}
                  disabled={!(drafts[q.id] ?? '').trim()}
                  onPress={() => publish({ type: 'extra_answer', questionId: q.id, text: (drafts[q.id] ?? '').trim() })}
                />
              </>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
