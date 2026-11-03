import { randomUUID } from 'expo-crypto';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { Icon } from '@/components/icons';
import { Button, Card, DateInput, IconButton, Input, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { pickPhoto } from '@/data/photos';
import { useApp } from '@/data/store';
import { daysBetween } from '@/game/dates';
import { useT } from '@/i18n';
import { BLOCK_TEXT, radius, stroke, useColors } from '@/theme';

/** Fotos que os mandáis (las que irán al widget del otro) y diario de recuerdos. */
export default function Memories() {
  const { t, fmt } = useT();
  const c = useColors();
  const { state, me, partnerName, today } = useCouple();
  const publish = useApp((s) => s.publish);
  const [caption, setCaption] = useState('');
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState<string | null>(today);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();

  const photos = [...state.photos].reverse();
  const memories = [...state.memories].sort((a, b) => daysBetween(a.date, b.date));

  const choose = async (then: (uri: string) => void) => {
    const uri = await pickPhoto();
    if (uri === 'denied') Alert.alert(t.photos.permission);
    else if (uri) then(uri);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Row style={{ justifyContent: 'space-between' }}>
        <IconButton label={t.common.back} icon={<Icon name="back" color={c.text} />} onPress={() => router.back()} />
        <Txt variant="label" color={c.textMuted}>
          {state.photos.length} · {state.memories.length}
        </Txt>
      </Row>
      <Txt variant="title">{t.photos.title}</Txt>

      {/* Mandar una foto */}
      <Card tone="lilac" style={{ gap: 10 }}>
        <Input value={caption} onChangeText={setCaption} placeholder={t.photos.captionPh} maxLength={140} />
        <Button
          title={t.photos.send}
          icon={<Icon name="plus" color={c.onInk} size={18} />}
          onPress={() =>
            choose(async (uri) => {
              await publish({ type: 'photo', photoId: randomUUID(), uri, caption: caption.trim() });
              setCaption('');
            })
          }
        />
      </Card>
      {photos.length === 0 ? <Txt variant="muted">{t.photos.none}</Txt> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {photos.map((p) => (
          <View key={p.id} style={{ width: '31.8%', gap: 2 }}>
            <View style={{ aspectRatio: 1, borderRadius: radius.md, borderWidth: stroke.line, borderColor: c.border, overflow: 'hidden', backgroundColor: c.surfaceAlt }}>
              <Image source={{ uri: p.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessibilityLabel={p.caption || t.photos.title} />
              <View style={{ position: 'absolute', left: 6, top: 6, width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: 'rgba(42,15,31,0.12)', backgroundColor: p.by === me ? c.coral : c.lilac }} />
            </View>
            {p.caption ? (
              <Txt variant="small" numberOfLines={1}>
                {p.caption}
              </Txt>
            ) : null}
          </View>
        ))}
      </View>

      {/* Diario */}
      <SectionTitle right={<Button variant="ghost" small title={`+ ${t.photos.addMemory}`} onPress={() => setAdding((v) => !v)} />}>{t.photos.memories}</SectionTitle>
      {adding ? (
        <Card style={{ gap: 10 }}>
          <Input value={title} onChangeText={setTitle} placeholder={t.photos.memoryTitlePh} maxLength={80} />
          <DateInput value={date} placeholder={t.common.datePh} onChange={(v) => setDate(v)} />
          <Input value={text} onChangeText={setText} placeholder={t.photos.memoryTextPh} multiline maxLength={1000} />
          <Row>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.photos.addPhoto}
              onPress={() => choose(setPhoto)}
              style={{ width: 64, height: 64, borderRadius: radius.md, borderWidth: stroke.line, borderColor: c.border, backgroundColor: c.butter, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              {photo ? <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} /> : <Icon name="plus" color={BLOCK_TEXT} />}
            </Pressable>
            <Button
              style={{ flex: 1 }}
              title={t.common.save}
              disabled={!title.trim() || !date}
              onPress={async () => {
                await publish({ type: 'memory_add', memoryId: randomUUID(), title: title.trim(), date: date!, text: text.trim(), photo });
                setTitle('');
                setText('');
                setPhoto(undefined);
                setAdding(false);
              }}
            />
          </Row>
        </Card>
      ) : null}
      {memories.length === 0 && !adding ? <Txt variant="muted">{t.photos.noMemories}</Txt> : null}
      {memories.map((m) => (
        <View key={m.id} style={{ flexDirection: 'row', gap: 12 }}>
          {/* Línea de tiempo */}
          <View style={{ alignItems: 'center', width: 18 }}>
            <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: c.border, backgroundColor: m.by === me ? c.coral : c.lilac, marginTop: 18 }} />
            <View style={{ flex: 1, width: 2.5, backgroundColor: c.border, opacity: 0.3 }} />
          </View>
          <Card style={{ flex: 1, gap: 6 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt variant="label" color={c.textMuted}>
                {m.date.split('-').reverse().join('/')} · {m.by === me ? t.common.you : partnerName}
              </Txt>
              <IconButton label={t.common.delete} icon={<Icon name="close" size={14} color={c.text} />} onPress={() => publish({ type: 'memory_remove', memoryId: m.id })} size={30} />
            </Row>
            <Txt variant="h3">{m.title}</Txt>
            {m.photo ? (
              <View style={{ aspectRatio: 1.4, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, overflow: 'hidden' }}>
                <Image source={{ uri: m.photo }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
              </View>
            ) : null}
            {m.text ? <Txt>{m.text}</Txt> : null}
          </Card>
        </View>
      ))}
      <Txt variant="small" center color={c.textMuted}>
        {fmt(t.photos.fromPartner, { name: partnerName })}: {state.photos.filter((p) => p.by !== me).length}
      </Txt>
    </Screen>
  );
}
