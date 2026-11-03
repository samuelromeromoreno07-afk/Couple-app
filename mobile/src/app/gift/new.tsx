import { randomUUID } from 'expo-crypto';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { GiftView } from '@/components/gift-views';
import { Icon } from '@/components/icons';
import { Button, Card, IconButton, Input, Row, Screen, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { pickPhoto } from '@/data/photos';
import { useApp } from '@/data/store';
import type { GiftData, GiftMoment, GiftTemplate } from '@/game/types';
import { useT } from '@/i18n';
import { fonts, radius, stroke, useColors } from '@/theme';

/** Contenido de partida para que la plantilla no empiece vacía. */
function starter(template: GiftTemplate, partnerName: string, locale: 'es' | 'en'): GiftData {
  const es = locale === 'es';
  switch (template) {
    case 'carta':
      return { template, to: partnerName, body: '' };
    case 'constelaciones':
      return {
        template,
        title: es ? 'Nuestras estrellas' : 'Our stars',
        stars: [{ text: '' }, { text: '' }, { text: '' }],
        ending: es ? 'Eres mi constelación favorita.' : 'You are my favorite constellation.',
      };
    case 'globos':
      return { template, title: es ? 'Explota los globos' : 'Pop the balloons', balloons: [{ text: '' }, { text: '' }, { text: '' }] };
    case 'tarro':
      return {
        template,
        title: es ? `Razones por las que quiero a ${partnerName}` : `Reasons I love ${partnerName}`,
        reasons: es ? ['Porque me haces reír cuando menos lo espero', 'Por cómo me miras cuando crees que no me doy cuenta', ''] : ['You make me laugh when I least expect it', 'The way you look at me when you think I do not notice', ''],
      };
    case 'galleta':
      return { template, message: '' };
    case 'album':
      return { template, title: es ? 'Nuestro año' : 'Our year', song: '', pages: [{ caption: '' }, { caption: '' }] };
    case 'tarta':
      return { template, occasion: es ? '¡Feliz cumpleaños!' : 'Happy birthday!', message: '', candles: 3 };
    case 'rasca':
      return { template, prize: '', message: '' };
    case 'mapa':
      return { template, title: es ? 'Nuestro mapa' : 'Our map', places: [{ name: '', note: '' }, { name: '', note: '' }] };
    case 'vales':
      return {
        template,
        title: es ? `Vales para ${partnerName}` : `Coupons for ${partnerName}`,
        coupons: es ? ['Un masaje de 20 minutos', 'Elijo yo la peli', 'Desayuno en la cama'] : ['A 20-minute massage', 'I pick the movie', 'Breakfast in bed'],
      };
  }
}

export default function NewGift() {
  const { template = 'carta' } = useLocalSearchParams<{ template: GiftTemplate }>();
  const { t, fmt, locale } = useT();
  const c = useColors();
  const { myName, partnerName } = useCouple();
  const publish = useApp((s) => s.publish);
  const [data, setData] = useState<GiftData>(() => starter(template, partnerName, locale));
  const [preview, setPreview] = useState(false);
  const copy = t.gifts.templates[template];

  const update = (patch: Partial<GiftData>) => setData({ ...data, ...patch } as GiftData);
  const choosePhoto = async (set: (uri: string) => void) => {
    const uri = await pickPhoto();
    if (uri === 'denied') Alert.alert(t.photos.permission);
    else if (uri) set(uri);
  };

  const valid = (() => {
    switch (data.template) {
      case 'carta':
        return !!data.body.trim();
      case 'constelaciones':
        return data.stars.some((m) => m.text.trim() || m.photo);
      case 'globos':
        return data.balloons.some((m) => m.text.trim() || m.photo);
      case 'tarro':
        return data.reasons.some((r) => r.trim());
      case 'galleta':
        return !!data.message.trim();
      case 'album':
        return data.pages.some((p) => p.caption.trim() || p.photo);
      case 'tarta':
        return !!data.message.trim();
      case 'rasca':
        return !!data.prize.trim();
      case 'mapa':
        return data.places.some((p) => p.name.trim());
      case 'vales':
        return data.coupons.some((x) => x.trim());
    }
  })();

  const send = async () => {
    const giftId = randomUUID();
    await publish({ type: 'gift_send', giftId, data });
    // Al enviarlo, se abre como lo verá tu pareja, con el panel para compartirlo
    router.replace({ pathname: '/gift/[id]', params: { id: giftId, share: '1' } });
  };

  return (
    <Screen edges={['top', 'bottom']} contentStyle={{ paddingBottom: 40 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <IconButton label={t.common.close} icon={<Icon name="close" color={c.text} />} onPress={() => router.back()} />
        <Row>
          <Button small variant={preview ? 'secondary' : 'primary'} title={t.giftFlow.edit} onPress={() => setPreview(false)} />
          <Button small variant={preview ? 'primary' : 'secondary'} title={t.giftFlow.preview} onPress={() => setPreview(true)} disabled={!valid} />
        </Row>
      </Row>
      <Txt variant="title">{copy.name}</Txt>
      <Txt variant="muted">{copy.desc}</Txt>

      {preview ? (
        // Vista previa tal y como la verá tu pareja, en un marco de móvil
        <View style={{ height: 640, borderRadius: 28, overflow: 'hidden', borderWidth: 6, borderColor: '#2A0F1F' }}>
          <GiftView data={data} from={myName} to={partnerName} />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {data.template === 'constelaciones' || data.template === 'globos' ? (
            <>
              <Input label={t.giftFlow.titlePh} value={data.title} onChangeText={(title) => update({ title })} maxLength={60} />
              <MomentsEditor
                items={data.template === 'constelaciones' ? data.stars : data.balloons}
                max={data.template === 'constelaciones' ? 12 : 9}
                addLabel={data.template === 'constelaciones' ? t.giftFlow.constelaciones.addStar : t.giftFlow.globos.addBalloon}
                onChange={(items) => update(data.template === 'constelaciones' ? { stars: items } : { balloons: items })}
                choosePhoto={choosePhoto}
              />
              {data.template === 'constelaciones' ? (
                <Input value={data.ending} onChangeText={(ending) => update({ ending })} placeholder={t.giftFlow.constelaciones.endingPh} multiline maxLength={300} />
              ) : null}
            </>
          ) : null}

          {data.template === 'tarro' ? (
            <>
              <Input label={t.giftFlow.titlePh} value={data.title} onChangeText={(title) => update({ title })} maxLength={60} />
              {data.reasons.map((r, i) => (
                <Input key={i} value={r} onChangeText={(v) => update({ reasons: data.reasons.map((x, j) => (j === i ? v : x)) })} placeholder={t.giftFlow.tarro.reasonPh} maxLength={140} />
              ))}
              {data.reasons.length < 30 ? (
                <Button variant="secondary" small title={`+ ${t.giftFlow.tarro.addReason}`} onPress={() => update({ reasons: [...data.reasons, ''] })} />
              ) : null}
            </>
          ) : null}

          {data.template === 'galleta' ? (
            <Input value={data.message} onChangeText={(message) => update({ message })} placeholder={t.giftFlow.galleta.messagePh} multiline maxLength={200} />
          ) : null}

          {data.template === 'carta' ? (
            <>
              <Input label={t.gifts.letterTo} value={data.to} onChangeText={(to) => update({ to })} maxLength={40} />
              <Input value={data.body} onChangeText={(body) => update({ body })} placeholder={t.gifts.letterBody} multiline maxLength={3000} style={{ minHeight: 200 }} />
            </>
          ) : null}

          {data.template === 'album' ? (
            <>
              <Input label={t.giftFlow.titlePh} value={data.title} onChangeText={(title) => update({ title })} maxLength={60} />
              {data.pages.map((p, i) => (
                <Card key={i} style={{ gap: 10 }}>
                  <Txt variant="label">{fmt(t.giftFlow.album.page, { n: i + 1 })}</Txt>
                  <Row>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t.giftFlow.album.pickPhoto}
                      onPress={() => choosePhoto((uri) => update({ pages: data.pages.map((x, j) => (j === i ? { ...x, photo: uri } : x)) }))}
                      style={{ width: 84, height: 84, borderRadius: radius.md, borderWidth: stroke.line, borderColor: c.border, backgroundColor: c.lilac, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                      {p.photo ? <Image source={{ uri: p.photo }} style={{ width: '100%', height: '100%' }} /> : <Icon name="plus" size={28} color="#2A0F1F" />}
                    </Pressable>
                    <View style={{ flex: 1 }}>
                      <Input
                        value={p.caption}
                        onChangeText={(caption) => update({ pages: data.pages.map((x, j) => (j === i ? { ...x, caption } : x)) })}
                        placeholder={t.giftFlow.album.captionPh}
                        maxLength={140}
                      />
                    </View>
                  </Row>
                </Card>
              ))}
              {data.pages.length < 12 ? (
                <Button variant="secondary" small title={`+ ${t.giftFlow.album.addPage}`} onPress={() => update({ pages: [...data.pages, { caption: '' }] })} />
              ) : null}
            </>
          ) : null}

          {data.template === 'tarta' ? (
            <>
              <Input value={data.occasion} onChangeText={(occasion) => update({ occasion })} placeholder={t.giftFlow.tarta.occasionPh} maxLength={60} />
              <Input value={data.message} onChangeText={(message) => update({ message })} placeholder={t.giftFlow.tarta.messagePh} multiline maxLength={500} />
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt variant="bodyBold">{t.giftFlow.tarta.candles}</Txt>
                <Row>
                  <IconButton label="-" icon={<Text style={{ fontFamily: fonts.titleBold, fontSize: 20, color: c.text }}>−</Text>} onPress={() => update({ candles: Math.max(1, data.candles - 1) })} />
                  <Txt variant="h2">{data.candles}</Txt>
                  <IconButton label="+" icon={<Icon name="plus" color={c.text} />} onPress={() => update({ candles: Math.min(10, data.candles + 1) })} />
                </Row>
              </Row>
            </>
          ) : null}

          {data.template === 'rasca' ? (
            <>
              <Input value={data.prize} onChangeText={(prize) => update({ prize })} placeholder={t.giftFlow.rasca.prizePh} maxLength={80} />
              <Input value={data.message} onChangeText={(message) => update({ message })} placeholder={t.giftFlow.rasca.messagePh} multiline maxLength={300} />
            </>
          ) : null}

          {data.template === 'mapa' ? (
            <>
              <Input label={t.giftFlow.titlePh} value={data.title} onChangeText={(title) => update({ title })} maxLength={60} />
              {data.places.map((p, i) => (
                <Card key={i} style={{ gap: 8 }}>
                  <Txt variant="label">
                    {i + 1}. {t.giftFlow.mapa.placePh}
                  </Txt>
                  <Input value={p.name} onChangeText={(name) => update({ places: data.places.map((x, j) => (j === i ? { ...x, name } : x)) })} placeholder={t.giftFlow.mapa.placePh} maxLength={50} />
                  <Input value={p.note} onChangeText={(note) => update({ places: data.places.map((x, j) => (j === i ? { ...x, note } : x)) })} placeholder={t.giftFlow.mapa.notePh} maxLength={140} />
                </Card>
              ))}
              {data.places.length < 8 ? (
                <Button variant="secondary" small title={`+ ${t.giftFlow.mapa.addPlace}`} onPress={() => update({ places: [...data.places, { name: '', note: '' }] })} />
              ) : null}
            </>
          ) : null}

          {data.template === 'vales' ? (
            <>
              <Input label={t.giftFlow.titlePh} value={data.title} onChangeText={(title) => update({ title })} maxLength={60} />
              {data.coupons.map((x, i) => (
                <Input key={i} value={x} onChangeText={(v) => update({ coupons: data.coupons.map((y, j) => (j === i ? v : y)) })} placeholder={t.giftFlow.vales.couponPh} maxLength={80} />
              ))}
              {data.coupons.length < 10 ? (
                <Button variant="secondary" small title={`+ ${t.giftFlow.vales.addCoupon}`} onPress={() => update({ coupons: [...data.coupons, ''] })} />
              ) : null}
            </>
          ) : null}
          <Input label={t.giftFlow.songPh} value={data.song ?? ''} onChangeText={(song) => update({ song })} placeholder={t.giftFlow.album.songPh} maxLength={80} />
        </View>
      )}

      <Button variant="love" title={fmt(t.giftFlow.send, { name: partnerName })} disabled={!valid} onPress={send} />
      <Txt variant="small" center color={c.textMuted}>
        {t.gifts.shareSoon}
      </Txt>
    </Screen>
  );
}

/** Lista de momentos (foto opcional + frase) para Constelaciones y Globos. */
function MomentsEditor({
  items,
  max,
  addLabel,
  onChange,
  choosePhoto,
}: {
  items: GiftMoment[];
  max: number;
  addLabel: string;
  onChange: (items: GiftMoment[]) => void;
  choosePhoto: (set: (uri: string) => void) => void;
}) {
  const { t } = useT();
  const c = useColors();
  return (
    <>
      {items.map((m, i) => (
        <Row key={i}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.giftFlow.album.pickPhoto}
            onPress={() => choosePhoto((uri) => onChange(items.map((x, j) => (j === i ? { ...x, photo: uri } : x))))}
            style={{ width: 64, height: 64, borderRadius: radius.md, borderWidth: stroke.line, borderColor: c.border, backgroundColor: c.butter, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
            {m.photo ? <Image source={{ uri: m.photo }} style={{ width: '100%', height: '100%' }} /> : <Icon name="plus" size={24} color="#2A0F1F" />}
          </Pressable>
          <View style={{ flex: 1 }}>
            <Input value={m.text} onChangeText={(text) => onChange(items.map((x, j) => (j === i ? { ...x, text } : x)))} placeholder={t.giftFlow.momentPh} maxLength={140} />
          </View>
        </Row>
      ))}
      {items.length < max ? <Button variant="secondary" small title={`+ ${addLabel}`} onPress={() => onChange([...items, { text: '' }])} /> : null}
    </>
  );
}
