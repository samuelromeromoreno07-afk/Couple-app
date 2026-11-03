import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GiftView } from '@/components/gift-views';
import { ShareGift } from '@/components/share-gift';
import { Icon } from '@/components/icons';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { fonts } from '@/theme';

/**
 * Abrir un regalo a pantalla completa, como en Ethos. Si lo has recibido tú,
 * tu pareja ve «Lo ha abierto N veces».
 */
export default function GiftScreen() {
  const { id, share } = useLocalSearchParams<{ id: string; share?: string }>();
  const { t, fmt } = useT();
  const insets = useSafeAreaInsets();
  const { state, me, myName, partnerName } = useCouple();
  const publish = useApp((s) => s.publish);
  const gift = state.gifts.find((g) => g.id === id);
  const received = !!gift && gift.by !== me;
  const giftId = gift?.id;
  // Justo después de enviarlo se abre el panel para compartirlo por enlace o QR
  const [sharing, setSharing] = useState(share === '1');

  useEffect(() => {
    if (received && giftId) publish({ type: 'gift_open', giftId });
  }, [received, giftId, publish]);

  if (!gift) return null;

  return (
    <View style={{ flex: 1, backgroundColor: '#20140E' }}>
      <GiftView
        data={gift.data}
        from={received ? partnerName : myName}
        to={received ? myName : partnerName}
        redeemed={gift.redeemed}
        onRedeem={received ? (index) => publish({ type: 'voucher_redeem', giftId: gift.id, index }) : undefined}
      />
      {/* Barra superior flotante */}
      <View style={{ position: 'absolute', top: insets.top + 10, left: 14, right: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.common.close}
          onPress={() => router.back()}
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={18} color="#2A0F1F" />
        </Pressable>
        {received ? (
          <Pressable accessibilityRole="button" onPress={() => router.replace('/gifts')} style={{ backgroundColor: '#B0245A', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 }}>
            <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 13, color: '#FFF6F0' }}>{t.giftFlow.reply}</Text>
          </Pressable>
        ) : (
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 }}>
              <Text style={{ fontFamily: fonts.mono, fontSize: 11, letterSpacing: 1, color: '#2A0F1F' }}>
                {gift.opens ? fmt(t.giftFlow.cover.opens, { n: gift.opens }) : t.giftFlow.notOpened}
              </Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => setSharing(true)} style={{ backgroundColor: '#B0245A', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 13, color: '#FFF6F0' }}>{t.share.button}</Text>
            </Pressable>
          </View>
        )}
      </View>
      {sharing && !received ? (
        <View style={{ position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 16 }}>
          <ShareGift data={gift.data} from={myName} to={partnerName} onClose={() => setSharing(false)} />
        </View>
      ) : null}
    </View>
  );
}
