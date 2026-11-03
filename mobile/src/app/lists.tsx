import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button, Chip, Input, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import type { ListId } from '@/game/types';
import { useT } from '@/i18n';
import { fonts, radius, space, useColors } from '@/theme';

const LISTS: { id: ListId; emoji: string }[] = [
  { id: 'planes', emoji: '🎈' },
  { id: 'viajes', emoji: '✈️' },
  { id: 'pelis', emoji: '🍿' },
  { id: 'compra', emoji: '🛒' },
];

/** Listas compartidas (como las notas compartidas de Couple Joy). */
export default function Lists() {
  const { t } = useT();
  const c = useColors();
  const { state, me, partnerName } = useCouple();
  const publish = useApp((s) => s.publish);
  const [list, setList] = useState<ListId>('planes');
  const [text, setText] = useState('');

  const items = state.lists.filter((i) => i.listId === list);
  const pending = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);

  const add = async () => {
    if (!text.trim()) return;
    await publish({ type: 'list_add', listId: list, itemId: randomUUID(), text: text.trim() });
    setText('');
  };

  const renderItem = (i: (typeof items)[number]) => (
    <Row key={i.id} style={{ backgroundColor: c.surface, borderRadius: radius.md, padding: space.sm, borderWidth: 1, borderColor: c.border }}>
      <Pressable
        onPress={() => publish({ type: 'list_toggle', itemId: i.id, done: !i.done })}
        style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: i.done ? c.sage : c.border, backgroundColor: i.done ? c.sage : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        {i.done ? <Text style={{ color: '#fff', fontFamily: fonts.bodyExtra }}>✓</Text> : null}
      </Pressable>
      <View style={{ flex: 1 }}>
        <Txt style={i.done ? { textDecorationLine: 'line-through', opacity: 0.6 } : undefined}>{i.text}</Txt>
        <Txt variant="small" color={c.textMuted}>
          {i.by === me ? t.common.you : partnerName}
        </Txt>
      </View>
      <Button variant="ghost" title="✕" onPress={() => publish({ type: 'list_remove', itemId: i.id })} style={{ minHeight: 36, paddingHorizontal: 8 }} />
    </Row>
  );

  return (
    <Screen edges={['top', 'bottom']}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt variant="title">{t.lists.title}</Txt>
        <Button variant="ghost" title={t.common.close} onPress={() => router.back()} />
      </Row>
      <Txt variant="muted">{t.lists.subtitle}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {LISTS.map((l) => (
          <Chip key={l.id} label={`${l.emoji} ${t.lists.names[l.id]}`} selected={l.id === list} onPress={() => setList(l.id)} />
        ))}
      </Row>
      <Row>
        <View style={{ flex: 1 }}>
          <Input value={text} onChangeText={setText} placeholder={t.lists.addPh} maxLength={120} onSubmitEditing={add} returnKeyType="done" />
        </View>
        <Button title="+" onPress={add} disabled={!text.trim()} style={{ paddingHorizontal: space.md }} />
      </Row>
      {items.length === 0 ? <Txt variant="muted">{t.lists.empty}</Txt> : null}
      {pending.map(renderItem)}
      {done.length ? <SectionTitle>{t.lists.done}</SectionTitle> : null}
      {done.map(renderItem)}
    </Screen>
  );
}
