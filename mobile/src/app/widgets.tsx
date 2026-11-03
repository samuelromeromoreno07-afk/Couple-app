import { Image } from 'expo-image';
import { router } from 'expo-router';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { DoodleView } from '@/components/couple';
import { PetView } from '@/components/pet';
import { Button, Card, Chip, Row, Screen, Txt } from '@/components/ui';
import { moodMeta } from '@/content/moods';
import { TOUCH_EMOJI } from '@/content/touches';
import { useCouple } from '@/data/hooks';
import { daysTogether } from '@/game/dates';
import { distanceStatus } from '@/game/distance';
import { useT } from '@/i18n';
import { fonts, space, useColors } from '@/theme';

type WidgetStyle = 'minimal' | 'ilustrado' | 'color';

/**
 * Vista previa de los widgets. Los de verdad serán nativos (WidgetKit en iPhone,
 * Glance en Android) y se refrescarán con notificaciones silenciosas.
 */
export default function Widgets() {
  const { t, fmt } = useT();
  const { state, me, partner, partnerName, today, streak } = useCouple();
  const [style, setStyle] = useState<WidgetStyle>('ilustrado');

  const lastNote = [...state.notes].reverse().find((n) => n.by === partner);
  const lastPhoto = [...state.photos].reverse().find((p) => p.by === partner);
  const dist = distanceStatus(state.distance, me, partner);
  const myMood = state.moods[today]?.[me];
  const theirMood = partner ? state.moods[today]?.[partner] : undefined;


  return (
    <Screen edges={['top', 'bottom']}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt variant="title">{t.widgets.title}</Txt>
        <Button variant="ghost" title={t.common.close} onPress={() => router.back()} />
      </Row>
      <Txt variant="muted">{t.widgets.subtitle}</Txt>
      <Row>
        {(['minimal', 'ilustrado', 'color'] as const).map((s) => (
          <Chip key={s} label={t.widgets.styles[s]} selected={style === s} onPress={() => setStyle(s)} />
        ))}
      </Row>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.sm, rowGap: space.md }}>
        <W widgetStyle={style} name={t.widgets.names.mascota}>
          <View style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
            <PetView pet={state.pet} size={70} />
          </View>
          <WText small>{state.pet?.name ?? t.pet.unnamed}</WText>
        </W>
        <W widgetStyle={style} name={t.widgets.names.contador}>
          <WText small>💞 {partnerName}</WText>
          <WText big>{state.startedOn ? daysTogether(state.startedOn, today) : 0}</WText>
          <WText small>{t.widgets.days}</WText>
        </W>
        <W widgetStyle={style} name={t.widgets.names.nota} wide>
          {lastNote?.kind === 'doodle' && lastNote.paths ? (
            <Row>
              <DoodleView paths={lastNote.paths} color={lastNote.color ?? '#5B4636'} size={110} />
              <WText>{fmt(t.doodle.from, { name: partnerName })}</WText>
            </Row>
          ) : (
            <>
              <WText small>✉️ {partnerName}</WText>
              <WText>
                {lastNote
                  ? lastNote.kind === 'touch'
                    ? `${TOUCH_EMOJI[lastNote.touchKind ?? 'miss_you']} ${t.touches.kinds[lastNote.touchKind ?? 'miss_you']}`
                    : lastNote.text
                  : t.widgets.noNote}
              </WText>
            </>
          )}
        </W>
        <W widgetStyle={style} name={t.widgets.names.animo}>
          <Row style={{ justifyContent: 'space-around', flex: 1 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 34 }}>{myMood ? moodMeta(myMood).emoji : '·'}</Text>
              <WText small>{t.common.you}</WText>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 34 }}>{theirMood ? moodMeta(theirMood).emoji : '·'}</Text>
              <WText small>{partnerName}</WText>
            </View>
          </Row>
        </W>
        <W widgetStyle={style} name={t.widgets.names.racha}>
          <WText small>🔥</WText>
          <WText big>{streak.days}</WText>
          <WText small>{streak.doneToday ? t.home.streakDone : t.widgets.streakDays}</WText>
        </W>
        <W widgetStyle={style} name={t.widgets.names.distancia}>
          <WText small>📍 {partnerName}</WText>
          <WText big>{dist.kind === 'km' ? `${dist.km}` : dist.kind === 'near' ? '💞' : '—'}</WText>
          <WText small>{dist.kind === 'km' ? 'km' : dist.kind === 'paused' ? t.distance.paused : ''}</WText>
        </W>
        <W widgetStyle={style} name={t.widgets.names.foto}>
          {lastPhoto ? (
            <Image source={{ uri: lastPhoto.uri }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" />
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 40 }}>📷</Text>
            </View>
          )}
          <WText small>{lastPhoto ? lastPhoto.caption || partnerName : t.widgets.noPhoto}</WText>
        </W>
      </View>

      <Card tone="alt">
        <Txt variant="bodyBold">{t.widgets.howTo}</Txt>
        <Txt variant="muted">{t.widgets.soon}</Txt>
      </Card>
    </Screen>
  );
}

const WidgetColor = createContext('#000');

function W({ children, wide, name, widgetStyle: style }: { children: ReactNode; wide?: boolean; name: string; widgetStyle: WidgetStyle }) {
  const c = useColors();
  const bg = style === 'minimal' ? c.surface : style === 'color' ? c.primary : c.lavenderSoft;
  const fg = style === 'color' ? c.primaryText : c.text;
  return (
    <View style={{ width: wide ? '100%' : '48%', gap: 4 }}>
      <View
        style={{
          aspectRatio: wide ? 2.1 : 1,
          borderRadius: 26,
          backgroundColor: bg,
          padding: 14,
          justifyContent: 'space-between',
          borderWidth: style === 'minimal' ? 1 : 0,
          borderColor: c.border,
          shadowColor: c.shadow,
          shadowOpacity: 0.15,
          shadowRadius: 10,
          elevation: 3,
          overflow: 'hidden',
        }}>
        <WidgetColor.Provider value={fg}>{children}</WidgetColor.Provider>
      </View>
      <Txt variant="small" center color={c.textMuted}>
        {name}
      </Txt>
    </View>
  );
}


function WText({ children, big, small }: { children: ReactNode; big?: boolean; small?: boolean }) {
  const color = useContext(WidgetColor);
  return (
    <Text
      numberOfLines={big ? 1 : 3}
      style={{
        color,
        fontFamily: big ? fonts.titleBold : small ? fonts.bodyBold : fonts.body,
        fontSize: big ? 40 : small ? 12 : 15,
        lineHeight: big ? 46 : small ? 16 : 20,
      }}>
      {children}
    </Text>
  );
}
