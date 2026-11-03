import { randomUUID } from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { Button, Card, Chip, DateInput, Input, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { moodMeta, MOODS } from '@/content/moods';
import { useCouple } from '@/data/hooks';
import { requestLocationPermission, shareMyLocation } from '@/data/location';
import { useApp } from '@/data/store';
import { addDays, daysBetween, daysTogether, nextYearly } from '@/game/dates';
import { distanceStatus } from '@/game/distance';
import { useT } from '@/i18n';
import { fonts, radius, space, useColors } from '@/theme';

const fmtDate = (key: string) => key.split('-').reverse().join('/');

export default function Us() {
  const { t, fmt } = useT();
  const c = useColors();
  const { state, me, partner, myName, partnerName, today } = useCouple();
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

  // Al entrar en la pestaña, si la distancia está activa, actualizamos la posición.
  useFocusEffect(
    useCallback(() => {
      if (myConsent && !myPaused) shareMyLocation().catch(() => {});
    }, [myConsent, myPaused]),
  );

  // Fechas: aniversario y cumpleaños automáticos + las que añadáis
  const upcoming = [
    ...(state.startedOn ? [{ id: 'aniv', label: t.us.anniversary, date: state.startedOn, emoji: '💞', removable: false }] : []),
    ...Object.entries(state.profiles).map(([uid, p]) => ({
      id: `bday-${uid}`,
      label: fmt(t.us.birthdayOf, { name: uid === me ? t.common.you : p.name }),
      date: p.birthday,
      emoji: '🎂',
      removable: false,
    })),
    ...state.dates.map((d) => ({ id: d.id, label: d.label, date: d.date, emoji: '📌', removable: true })),
  ]
    .map((d) => ({ ...d, next: nextYearly(d.date, today) }))
    .sort((a, b) => a.next.inDays - b.next.inDays);

  const notes = [...state.notes].reverse().slice(0, 30);
  const jarDays = Array.from({ length: 14 }, (_, i) => addDays(today, -13 + i));

  return (
    <Screen>
      <Txt variant="title">{t.us.title}</Txt>

      {/* Contador */}
      <Card tone="primary" style={{ alignItems: 'center' }}>
        <Txt style={{ fontFamily: fonts.titleBold, fontSize: 48, lineHeight: 54 }} color={c.primary}>
          {state.startedOn ? daysTogether(state.startedOn, today) : 0}
        </Txt>
        <Txt variant="bodyBold">{t.us.daysTogether}</Txt>
        {state.startedOn ? <Txt variant="muted">{fmt(t.us.since, { date: fmtDate(state.startedOn) })}</Txt> : null}
      </Card>

      {/* Ánimo */}
      <SectionTitle>{t.us.moodTitle}</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {MOODS.map((m) => {
          const selected = myMood === m.key;
          return (
            <Pressable
              key={m.key}
              onPress={() => publish({ type: 'mood', mood: m.key })}
              style={{
                alignItems: 'center',
                width: 76,
                paddingVertical: 8,
                borderRadius: radius.md,
                backgroundColor: selected ? m.color : c.surface,
                borderWidth: 1.5,
                borderColor: selected ? m.color : c.border,
              }}>
              <Text style={{ fontSize: 28 }}>{m.emoji}</Text>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11, color: c.text, textAlign: 'center' }} numberOfLines={2}>
                {t.us.moods[m.key]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Txt>
        {fmt(t.us.moodPartner, { name: partnerName })}{' '}
        {partnerMood ? `${moodMeta(partnerMood).emoji} ${t.us.moods[partnerMood]}` : t.us.moodNone}
      </Txt>
      <Card tone="alt">
        <Txt variant="bodyBold">🫙 {t.us.moodJar}</Txt>
        {[me, partner].filter(Boolean).map((uid) => (
          <Row key={uid} gap={2}>
            <Txt variant="small" style={{ width: 56 }} numberOfLines={1}>
              {uid === me ? t.common.you : partnerName}
            </Txt>
            {jarDays.map((d) => {
              const m = state.moods[d]?.[uid!];
              return (
                <View key={d} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: m ? moodMeta(m).color : c.border }} />
              );
            })}
          </Row>
        ))}
      </Card>

      {/* Estado manual */}
      <SectionTitle>{t.us.status}</SectionTitle>
      <Row style={{ flexWrap: 'wrap' }}>
        {t.us.statusOptions.map((s) => (
          <Chip key={s} label={s} selected={state.status[me] === s} onPress={() => publish({ type: 'status', status: state.status[me] === s ? null : s })} />
        ))}
      </Row>
      {partner && state.status[partner] ? (
        <Txt>
          {partnerName}: <Txt variant="bodyBold">{state.status[partner]}</Txt>
        </Txt>
      ) : null}

      {/* Notas */}
      <SectionTitle>{t.us.noteTitle}</SectionTitle>
      <Input value={note} onChangeText={setNote} placeholder={t.us.notePh} multiline maxLength={280} />
      <Button
        title={t.common.send}
        disabled={!note.trim()}
        onPress={async () => {
          await publish({ type: 'note', text: note.trim() });
          setNote('');
        }}
      />
      <SectionTitle>{t.us.notesTitle}</SectionTitle>
      {notes.length === 0 ? <Txt variant="muted">{t.us.noNotes}</Txt> : null}
      {notes.map((n) => {
        const mineNote = n.by === me;
        return (
          <View
            key={n.id}
            style={{
              alignSelf: mineNote ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              backgroundColor: mineNote ? c.primarySoft : c.surface,
              borderRadius: radius.md,
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderWidth: 1,
              borderColor: c.border,
            }}>
            <Txt>
              {n.kind === 'touch' ? (mineNote ? `💗 ${t.us.youTouched}` : `💗 ${fmt(t.us.touched, { name: partnerName })}`) : n.text}
            </Txt>
            <Txt variant="small" color={c.textMuted}>
              {new Date(n.at).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
            </Txt>
          </View>
        );
      })}

      {/* Cuenta atrás */}
      <SectionTitle>{t.us.meetTitle}</SectionTitle>
      <Card tone="lavender">
        {state.meetOn && daysBetween(today, state.meetOn) >= 0 ? (
          <Row style={{ justifyContent: 'space-between' }}>
            <Txt variant="h3">
              {daysBetween(today, state.meetOn) === 0 ? t.us.meetToday : fmt(t.us.meetIn, { n: daysBetween(today, state.meetOn) })}
            </Txt>
            <Button variant="ghost" title={t.us.meetClear} onPress={() => publish({ type: 'meet_on', date: null })} />
          </Row>
        ) : settingMeet ? (
          <View style={{ gap: space.sm }}>
            <DateInput value={null} placeholder={t.common.datePh} onChange={(v) => setMeetDate(v)} />
            <Button
              title={t.common.save}
              disabled={!meetDate || daysBetween(today, meetDate) < 0}
              onPress={async () => {
                await publish({ type: 'meet_on', date: meetDate });
                setSettingMeet(false);
              }}
            />
          </View>
        ) : (
          <Button variant="secondary" title={t.us.meetSet} onPress={() => setSettingMeet(true)} />
        )}
      </Card>

      {/* Fechas importantes */}
      <SectionTitle right={<Button variant="ghost" title={`+ ${t.us.addDate}`} onPress={() => setAddingDate((v) => !v)} />}>
        {t.us.dates}
      </SectionTitle>
      {addingDate ? (
        <Card>
          <Input value={newLabel} onChangeText={setNewLabel} placeholder={t.us.dateLabelPh} maxLength={60} />
          <DateInput value={null} placeholder={t.common.datePh} onChange={(v) => setNewDate(v)} />
          <Button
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
        <Card key={d.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Txt variant="bodyBold">
                {d.emoji} {d.label}
              </Txt>
              <Txt variant="muted">
                {fmtDate(d.next.day)} · {d.next.inDays === 0 ? t.us.isToday : fmt(t.us.inDays, { n: d.next.inDays })}
                {d.next.years > 0 ? ` · ${fmt(t.us.years, { n: d.next.years })}` : ''}
              </Txt>
            </View>
            {d.removable ? (
              <Button variant="ghost" title="✕" onPress={() => publish({ type: 'date_remove', dateId: d.id })} />
            ) : null}
          </Row>
        </Card>
      ))}

      {/* Distancia */}
      <SectionTitle>📍 {t.us.distance}</SectionTitle>
      <Card tone="sage">
        <Txt variant="h3">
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
        <Txt variant="small">{t.distance.rules}</Txt>
        {myConsent ? (
          <Row>
            <Button
              style={{ flex: 1 }}
              variant="secondary"
              title={myPaused ? t.distance.resume : t.distance.pause}
              onPress={async () => {
                await publish({ type: 'distance_pause', paused: !myPaused });
                if (myPaused) shareMyLocation(true).catch(() => {});
              }}
            />
            <Button style={{ flex: 1 }} variant="ghost" title={t.distance.disable} onPress={() => publish({ type: 'distance_consent', enabled: false })} />
          </Row>
        ) : (
          <Button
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
      <Txt variant="small" color={c.textMuted} center>
        {myName} & {partnerName}
      </Txt>
    </Screen>
  );
}
