import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Icon } from '@/components/icons';
import { Card, IconButton, ProgressBar, Row, Screen, Txt } from '@/components/ui';
import { gameById, gameScore, roundChoices } from '@/content/games';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, space, stroke, useColors } from '@/theme';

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
        <IconButton label={t.common.back} icon={<Icon name="back" color={c.text} />} onPress={() => router.back()} />
        <Txt variant="label">{fmt(t.games.progress, { done: score.mine, total: score.total })}</Txt>
      </Row>
      <Txt variant="title">{game.name[locale]}</Txt>
      <Txt variant="muted">{game.desc[locale]}</Txt>
      <ProgressBar value={score.mine / score.total} color={c.coral} />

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
        <Card tone="coral" style={{ gap: space.md, paddingVertical: space.lg, borderRadius: 30 }}>
          <Txt variant="h2" center>
            {current.prompt[locale]}
          </Txt>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {roundChoices(game, current, me, partner).map((ch) => (
              <Pressable
                key={ch.value}
                accessibilityRole="button"
                onPress={() => publish({ type: 'game_answer', gameId: game.id, roundId: current.id, choice: ch.value })}
                style={({ pressed }) => ({
                  flex: 1,
                  minHeight: 130,
                  padding: space.sm,
                  borderRadius: 24,
                  backgroundColor: pressed ? '#F2C46D' : '#FFF6F0',
                  borderWidth: stroke.line,
                  borderBottomWidth: pressed ? stroke.line : stroke.lift + 1,
                  borderColor: 'rgba(42,15,31,0.12)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: [{ translateY: pressed ? 3 : 0 }],
                })}>
                <Text style={{ fontFamily: fonts.titleBold, fontSize: 20, lineHeight: 24, color: BLOCK_TEXT, textAlign: 'center' }}>
                  {game.id === 'probable' ? (ch.value === me ? t.games.me : partnerName) : ch.label[locale]}
                </Text>
              </Pressable>
            ))}
          </View>
          <View pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', top: '58%', width: 42, height: 42, borderRadius: 21, backgroundColor: '#2A0F1F', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: fonts.titleBold, fontSize: 14, color: '#FFF6F0' }}>VS</Text>
          </View>
        </Card>
      ) : (
        <Card tone="butter" style={{ alignItems: 'center' }}>
          <Txt variant="h2">{t.games.finished}</Txt>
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
