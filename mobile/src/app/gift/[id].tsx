import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { GiftView } from '@/components/gift-views';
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

  useEffect(() => {
    if (gift && received && !gift.openedAt) publish({ type: 'gift_open', giftId: gift.id });
  }, [gift, received, publish]);

  if (!gift) return null;
  const copy = t.gifts.templates[gift.data.template];

  return (
    <Screen edges={['top', 'bottom']} contentStyle={{ paddingBottom: 40 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <IconButton label={t.common.close} icon={<Icon name="close" color={c.text} />} onPress={() => router.back()} />
        <Txt variant="label" color={c.textMuted}>
          {received ? fmt(t.giftFlow.newGift, { name: partnerName }) : gift.openedAt ? t.giftFlow.opened : t.giftFlow.notOpened}
        </Txt>
      </Row>
      <Txt variant="title">{copy.name}</Txt>
      <GiftView
        data={gift.data}
        from={received ? partnerName : myName}
        redeemed={gift.redeemed}
        onRedeem={received ? (index) => publish({ type: 'voucher_redeem', giftId: gift.id, index }) : undefined}
      />
      {received ? <Button variant="secondary" title={t.giftFlow.reply} onPress={() => router.replace('/gifts')} /> : null}
    </Screen>
  );
}
