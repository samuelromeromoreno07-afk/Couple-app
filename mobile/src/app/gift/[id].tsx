import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { GiftCover, GiftView, SongChip } from '@/components/gift-views';
import { Icon } from '@/components/icons';
import { Button, IconButton, Row, Screen, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { useColors } from '@/theme';

/** Abrir un regalo. Si lo has recibido tú, tu pareja ve "Lo ha abierto". */
export default function GiftScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, fmt } = useT();
  const c = useColors();
  const { state, me, myName, partnerName } = useCouple();
  const publish = useApp((s) => s.publish);
  const gift = state.gifts.find((g) => g.id === id);
  const received = !!gift && gift.by !== me;
  // Quien lo recibe ve primero la portada; cada vez que lo abre, cuenta.
  const [started, setStarted] = useState(!received);
  const giftId = gift?.id;

  useEffect(() => {
    if (started && received && giftId) publish({ type: 'gift_open', giftId });
  }, [started, received, giftId, publish]);

  if (!gift) return null;
  const copy = t.gifts.templates[gift.data.template];

  return (
    <Screen edges={['top', 'bottom']} contentStyle={{ paddingBottom: 40 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <IconButton label={t.common.close} icon={<Icon name="close" color={c.text} />} onPress={() => router.back()} />
        <Txt variant="label" color={c.textMuted}>
          {received ? fmt(t.giftFlow.newGift, { name: partnerName }) : gift.opens ? fmt(t.giftFlow.cover.opens, { n: gift.opens }) : t.giftFlow.notOpened}
        </Txt>
      </Row>
      {!started ? (
        <GiftCover from={partnerName} title={copy.name} song={gift.data.song} onStart={() => setStarted(true)} />
      ) : (
        <>
      <Txt variant="title">{copy.name}</Txt>
      {gift.data.song && gift.data.template !== 'album' ? <SongChip song={gift.data.song} /> : null}
      <GiftView
        data={gift.data}
        from={received ? partnerName : myName}
        redeemed={gift.redeemed}
        onRedeem={received ? (index) => publish({ type: 'voucher_redeem', giftId: gift.id, index }) : undefined}
      />
      {received ? <Button variant="secondary" title={t.giftFlow.reply} onPress={() => router.replace('/gifts')} /> : null}
        </>
      )}
    </Screen>
  );
}
