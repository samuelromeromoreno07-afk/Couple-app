import { randomUUID } from 'expo-crypto';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

import { DoodleView, MoodJar } from '@/components/couple';
import { Icon } from '@/components/icons';
import { Button, Card, Chip, DateInput, IconButton, Input, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { moodMeta, MOODS } from '@/content/moods';
import { TOUCH_EMOJI } from '@/content/touches';
import { useCouple } from '@/data/hooks';
import { requestLocationPermission, shareMyLocation } from '@/data/location';
import { useApp } from '@/data/store';
import { daysBetween, daysTogether, nextYearly } from '@/game/dates';
import { distanceStatus } from '@/game/distance';
import type { MoodKey } from '@/game/types';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, radius, stroke, useColors } from '@/theme';

const fmtDate = (key: string) => key.split('-').reverse().join('/');

export default function Us() {
  const { t, fmt } = useT();
  const c = useColors();
  const { state, me, partner, partnerName, today } = useCouple();
  const publish = useApp((s) => s.publish);
  const [note, setNote] = useState('');
  const [addingDate, setAddingDate] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newDate, setNewDate] = useState<string | null>(null);
  const [settingMeet, setSettingMeet] = useState(false);
  const [meetDate, setMeetDate] = useState<string | null>(null);

  const myMood = state.moods[today]?.[me];
  const partnerMood = partner ? state.moods[today]?.[partner] : undefined;
  const dist = distanceStatus(state.distance, me, partner);
  const myConsent = !!state.distance.consent[me];
  const myPaused = !!state.distance.paused[me];
  const meetIn = state.meetOn ? daysBetween(today, state.meetOn) : -1;

  useFocusEffect(
    useCallback(() => {
      if (myConsent && !myPaused) shareMyLocation().catch(() => {});
    }, [myConsent, myPaused]),
  );

  const upcoming = [
    ...(state.startedOn ? [{ id: 'aniv', label: t.us.anniversary, date: state.startedOn, removable: false }] : []),
    ...Object.entries(state.profiles).map(([uid, p]) => ({
      id: `bday-${uid}`,
      label: fmt(t.us.birthdayOf, { name: uid === me ? t.common.you : p.name }),
      date: p.birthday,
      removable: false,
    })),
    ...state.dates.map((d) => ({ id: d.id, label: d.label, date: d.date, removable: true })),
  ]
    .map((d) => ({ ...d, next: nextYearly(d.date, today) }))
    .sort((a, b) => a.next.inDays - b.next.inDays);

  const notes = [...state.notes].reverse().slice(0, 20);
  const jar: MoodKey[] = Object.keys(state.moods)
    .sort()
    .flatMap((d) => Object.values(state.moods[d]));

  const send = async () => {
    if (!note.trim()) return;
    await publish({ type: 'note', text: note.trim() });
    setNote('');
  };

  return (
    <Screen>
      <Txt variant="title">{t.us.title}</Txt>

      {/* Contador gigante con cuenta atrás */}
      <Card tone="coral" style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', borderRadius: 30, padding: 20 }}>
        <View>
          {state.startedOn ? <Txt variant="label">{fmt(t.us.since, { date: fmtDate(state.startedOn) })}</Txt> : null}
          <Text style={{ fontFamily: fonts.titleBold, fontSize: 72, lineHeight: 76, color: BLOCK_TEXT }}>
            {state.startedOn ? daysTogether(state.startedOn, today) : 0}
          </Text>
          <Txt variant="h3">{t.us.daysTogether}</Txt>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setSettingMeet((v) => !v)}
          style={{ backgroundColor: '#FFF6F0', borderWidth: stroke.line, borderColor: 'rgba(42,15,31,0.12)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 10, alignItems: 'center', minWidth: 84 }}>
          <Text style={{ fontFamily: fonts.titleBold, fontSize: 28, lineHeight: 32, color: BLOCK_TEXT }}>{meetIn >= 0 ? meetIn : '+'}</Text>
          <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 11, lineHeight: 14, color: BLOCK_TEXT, textAlign: 'center' }}>
            {meetIn > 0 ? t.us.daysToMeet : meetIn === 0 ? t.common.today : t.us.meetSet}
          </Text>
        </Pressable>
      </Card>
      {settingMeet ? (
        <Card>
          <Txt variant="label">{t.us.meetSet}</Txt>
          <DateInput value={null} placeholder={t.common.datePh} onChange={(v) => setMeetDate(v)} />
          <Row>
            <Button
              style={{ flex: 1 }}
              small
              title={t.common.save}
              disabled={!meetDate || daysBetween(today, meetDate) < 0}
              onPress={async () => {
                await publish({ type: 'meet_on', date: meetDate });
                setSettingMeet(false);
              }}
            />
            {state.meetOn ? (
              <Button
                small
                variant="secondary"
                title={t.us.meetClear}
                onPress={async () => {
                  await publish({ type: 'meet_on', date: null });
                  setSettingMeet(false);
                }}
              />
            ) : null}
          </Row>
        </Card>
      ) : null}

      {/* Ánimo de los dos */}
      <Row gap={12}>
        <MoodCard who={t.common.you} mood={myMood} />
        <MoodCard who={partnerName} mood={partnerMood} />
      </Row>
      <Txt variant="label">{t.us.moodTitle}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {MOODS.map((m) => {
          const selected = myMood === m.key;
          return (
            <Pressable
              key={m.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => publish({ type: 'mood', mood: m.key })}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 12,
                height: 42,
                borderRadius: radius.pill,
                backgroundColor: selected ? m.color : c.surface,
                borderWidth: 1,
                borderColor: c.border,
              }}>
              <Text style={{ fontSize: 18 }}>{m.emoji}</Text>
              <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 13, color: selected ? BLOCK_TEXT : c.text }}>{t.us.moods[m.key]}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Tarro + estado */}
      <Row gap={12} style={{ alignItems: 'stretch' }}>
        <Card tone="sky" style={{ width: 132, alignItems: 'center', borderRadius: 26 }}>
          <MoodJar moods={jar} height={110} />
          <Txt variant="small" center>
            {t.us.moodJar}
          </Txt>
        </Card>
        <Card tone="mint" style={{ flex: 1, borderRadius: 26 }}>
          <Txt variant="label">{t.us.status}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {t.us.statusOptions.slice(0, 4).map((s) => (
              <Chip key={s} label={s} selected={state.status[me] === s} onPress={() => publish({ type: 'status', status: state.status[me] === s ? null : s })} style={{ paddingHorizontal: 10, paddingVertical: 6 }} />
            ))}
          </View>
          {partner && state.status[partner] ? (
            <Txt variant="small">
              {partnerName}: {state.status[partner]}
            </Txt>
          ) : null}
        </Card>
      </Row>

      {/* Fotos y recuerdos */}
      <Card tone="lilac" onPress={() => router.push('/memories')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Icon name="heart" size={26} color={BLOCK_TEXT} fill="#FFF6F0" />
        <View style={{ flex: 1 }}>
          <Txt variant="h3">{t.photos.title}</Txt>
          <Txt variant="small">
            {state.photos.length} · {state.memories.length}
          </Txt>
        </View>
      </Card>

      {/* Notas */}
      <SectionTitle right={<Button variant="ghost" small title={t.lists.open} onPress={() => router.push('/lists')} />}>{t.us.notesTitle}</SectionTitle>
      <Row>
        <IconButton label={t.doodle.button} tone="butter" icon={<Icon name="pencil" color={BLOCK_TEXT} />} onPress={() => router.push('/doodle')} size={52} />
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={t.us.notePh}
          placeholderTextColor={c.textMuted}
          maxLength={280}
          onSubmitEditing={send}
          returnKeyType="send"
          accessibilityLabel={t.us.noteTitle}
          style={{ flex: 1, height: 52, borderWidth: stroke.line, borderColor: c.border, borderRadius: 26, paddingHorizontal: 18, fontFamily: fonts.bodyBold, fontSize: 15, color: c.text, backgroundColor: c.surface }}
        />
        <IconButton label={t.common.send} tone="ink" icon={<Icon name="send" color={c.onInk} />} onPress={send} size={52} />
      </Row>
      {notes.length === 0 ? <Txt variant="muted">{t.us.noNotes}</Txt> : null}
      {notes.map((n) => {
        const mineNote = n.by === me;
        return (
          <View key={n.id} style={{ alignSelf: mineNote ? 'flex-end' : 'flex-start', maxWidth: '82%' }}>
            {n.kind === 'doodle' && n.paths ? (
              <DoodleView paths={n.paths} color={n.color ?? '#5B4636'} size={150} />
            ) : (
              <View
                style={{
                  backgroundColor: mineNote ? c.surface : c.lilac,
                  borderWidth: stroke.line,
                  borderColor: c.border,
                  borderRadius: 20,
                  borderBottomRightRadius: mineNote ? 6 : 20,
                  borderBottomLeftRadius: mineNote ? 20 : 6,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                }}>
                <Text style={{ fontFamily: n.kind === 'touch' ? fonts.bodyExtra : fonts.body, fontSize: 15, lineHeight: 20, color: mineNote ? c.text : BLOCK_TEXT }}>
                  {n.kind === 'touch' ? `${TOUCH_EMOJI[n.touchKind ?? 'miss_you']} ${t.touches.kinds[n.touchKind ?? 'miss_you']}` : n.text}
                </Text>
              </View>
            )}
            <Txt variant="small" color={c.textMuted} style={{ textAlign: mineNote ? 'right' : 'left', marginTop: 2 }}>
              {new Date(n.at).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
            </Txt>
          </View>
        );
      })}

      {/* Fechas */}
      <SectionTitle right={<Button variant="ghost" small title={`+ ${t.us.addDate}`} onPress={() => setAddingDate((v) => !v)} />}>{t.us.dates}</SectionTitle>
      {addingDate ? (
        <Card>
          <Input value={newLabel} onChangeText={setNewLabel} placeholder={t.us.dateLabelPh} maxLength={60} />
          <DateInput value={null} placeholder={t.common.datePh} onChange={(v) => setNewDate(v)} />
          <Button
            small
            title={t.common.save}
            disabled={!newLabel.trim() || !newDate}
            onPress={async () => {
              await publish({ type: 'date_add', dateId: randomUUID(), label: newLabel.trim(), date: newDate!, kind: 'otra' });
              setNewLabel('');
              setNewDate(null);
              setAddingDate(false);
            }}
          />
        </Card>
      ) : null}
      {upcoming.map((d) => (
        <Card key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
          <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: c.butter, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: fonts.titleBold, fontSize: 20, lineHeight: 22, color: BLOCK_TEXT }}>{d.next.inDays}</Text>
            <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 9, color: BLOCK_TEXT }}>{t.widgets.days.toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="bodyBold">{d.label}</Txt>
            <Txt variant="muted">
              {fmtDate(d.next.day)}
              {d.next.years > 0 ? ` · ${fmt(t.us.years, { n: d.next.years })}` : ''}
            </Txt>
          </View>
          {d.removable ? (
            <IconButton label={t.common.delete} icon={<Icon name="close" size={16} color={c.text} />} onPress={() => publish({ type: 'date_remove', dateId: d.id })} size={36} />
          ) : null}
        </Card>
      ))}

      {/* Distancia */}
      <SectionTitle>{t.us.distance}</SectionTitle>
      <Card tone="sky" style={{ borderRadius: 26 }}>
        <Row gap={10}>
          <Icon name="pin" size={24} color={BLOCK_TEXT} fill="#FFF6F0" />
          <Txt variant="h3" style={{ flex: 1 }}>
            {dist.kind === 'off'
              ? t.distance.off
              : dist.kind === 'waiting_partner'
                ? fmt(t.distance.waitingPartner, { name: partnerName })
                : dist.kind === 'paused'
                  ? t.distance.paused
                  : dist.kind === 'unknown'
                    ? t.distance.unknown
                    : dist.kind === 'near'
                      ? t.distance.near
                      : fmt(t.distance.km, { km: dist.km })}
          </Txt>
        </Row>
        <Txt variant="small">{t.distance.rules}</Txt>
        {myConsent ? (
          <Row>
            <Button
              style={{ flex: 1 }}
              small
              variant="secondary"
              title={myPaused ? t.distance.resume : t.distance.pause}
              onPress={async () => {
                await publish({ type: 'distance_pause', paused: !myPaused });
                if (myPaused) shareMyLocation(true).catch(() => {});
              }}
            />
            <Button style={{ flex: 1 }} small variant="ghost" title={t.distance.disable} onPress={() => publish({ type: 'distance_consent', enabled: false })} />
          </Row>
        ) : (
          <Button
            small
            title={t.distance.enable}
            onPress={() =>
              Alert.alert(t.distance.consentTitle, t.distance.consentBody, [
                { text: t.common.cancel, style: 'cancel' },
                {
                  text: t.distance.consentAccept,
                  onPress: async () => {
                    const ok = await requestLocationPermission().catch(() => false);
                    if (!ok) {
                      Alert.alert(t.distance.permissionDenied);
                      return;
                    }
                    await publish({ type: 'distance_consent', enabled: true });
                    shareMyLocation(true).catch(() => {});
                  },
                },
              ])
            }
          />
        )}
      </Card>
    </Screen>
  );
}

function MoodCard({ who, mood }: { who: string; mood?: MoodKey }) {
  const { t } = useT();
  const c = useColors();
  const meta = mood ? moodMeta(mood) : null;
  return (
    <Card style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 24 }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: meta?.color ?? c.surfaceAlt, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 20 }}>{meta?.emoji ?? '·'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Txt variant="label" color={c.textMuted} numberOfLines={1}>
          {who}
        </Txt>
        <Txt variant="bodyBold" numberOfLines={2} style={{ fontSize: 14, lineHeight: 18 }}>
          {mood ? t.us.moods[mood] : t.us.moodNone}
        </Txt>
      </View>
    </Card>
  );
}
