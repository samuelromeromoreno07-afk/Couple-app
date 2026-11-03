import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button, Card, ProgressBar, Row, Screen, Txt } from '@/components/ui';
import { gameById, gameScore, roundChoices } from '@/content/games';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { fonts, radius, space, useColors } from '@/theme';

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { state, me, partner, partnerName } = useCouple();
  const publish = useApp((s) => s.publish);
  const game = gameById(id);
  if (!game || !partner) return null;

  const score = gameScore(game, state.games, me, partner);
  const answersOf = (roundId: string) => state.games[`${game.id}:${roundId}`] ?? {};
  // Ronda actual: la primera que no has contestado tú.
  const current = game.rounds.find((r) => answersOf(r.id)[me] === undefined);
  // Última ronda que has contestado, para enseñar el resultado.
  const answered = game.rounds.filter((r) => answersOf(r.id)[me] !== undefined);
  const last = answered[answered.length - 1];
  const labelOf = (roundId: string, value: string) => {
    const round = game.rounds.find((r) => r.id === roundId)!;
    const choice = roundChoices(game, round, me, partner).find((ch) => ch.value === value);
    if (game.id === 'probable') return value === me ? t.common.you : partnerName;
    return choice?.label[locale] ?? value;
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Button variant="ghost" title={`← ${t.common.back}`} onPress={() => router.back()} style={{ paddingHorizontal: 0 }} />
        <Txt variant="small">{fmt(t.games.progress, { done: score.mine, total: score.total })}</Txt>
      </Row>
      <Txt variant="title">
        {game.emoji} {game.name[locale]}
      </Txt>
      <Txt variant="muted">{game.desc[locale]}</Txt>
      <ProgressBar value={score.mine / score.total} color={c.primary} />

      {/* Resultado de la ronda anterior */}
      {last ? (
        <Animated.View key={last.id} entering={FadeIn}>
          <Card tone="alt">
            <Txt variant="small" color={c.textMuted}>
              {last.prompt[locale]}
            </Txt>
            <Txt>{fmt(t.games.youChose, { choice: labelOf(last.id, answersOf(last.id)[me]) })}</Txt>
            {answersOf(last.id)[partner] !== undefined ? (
              <>
                <Txt>{fmt(t.games.partnerChose, { name: partnerName, choice: labelOf(last.id, answersOf(last.id)[partner]) })}</Txt>
                {game.scoring === 'match' ? (
                  <Txt variant="bodyBold">{answersOf(last.id)[me] === answersOf(last.id)[partner] ? t.games.match : t.games.noMatch}</Txt>
                ) : null}
              </>
            ) : (
              <Txt variant="muted">{fmt(t.games.waiting, { name: partnerName })}</Txt>
            )}
          </Card>
        </Animated.View>
      ) : null}

      {current ? (
        <Card tone="lavender" style={{ gap: space.md, paddingVertical: space.lg }}>
          <Txt variant="h2" center>
            {current.prompt[locale]}
          </Txt>
          <View style={{ gap: space.sm }}>
            {roundChoices(game, current, me, partner).map((ch) => (
              <Pressable
                key={ch.value}
                onPress={() => publish({ type: 'game_answer', gameId: game.id, roundId: current.id, choice: ch.value })}
                style={({ pressed }) => ({
                  padding: space.md,
                  borderRadius: radius.md,
                  backgroundColor: c.surface,
                  borderWidth: 2,
                  borderColor: pressed ? c.primary : c.border,
                  alignItems: 'center',
                })}>
                <Text style={{ fontFamily: fonts.title, fontSize: 20, color: c.text }}>
                  {game.id === 'probable' ? (ch.value === me ? `🙋 ${t.games.me}` : `👉 ${partnerName}`) : ch.label[locale]}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>
      ) : (
        <Card tone="primary" style={{ alignItems: 'center' }}>
          <Txt variant="h2">🎉 {t.games.finished}</Txt>
          {game.scoring === 'match' && score.both > 0 ? (
            <Txt variant="h3">{fmt(t.games.score, { m: score.matches, n: score.both })}</Txt>
          ) : null}
        </Card>
      )}

      {game.scoring === 'match' && score.both > 0 ? (
        <Txt center variant="bodyBold">
          {fmt(t.games.score, { m: score.matches, n: score.both })}
        </Txt>
      ) : null}
    </Screen>
  );
}
