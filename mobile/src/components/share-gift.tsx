import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, Pressable, Share, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { encodeGiftLink, MAX_LINK_LENGTH, stripLocalPhotos } from '@/data/gift-link';
import type { GiftData } from '@/game/types';
import { useT } from '@/i18n';
import { fonts } from '@/theme';

/** Panel para compartir un regalo por enlace o QR (para imprimirlo en una tarjeta o caja). */
export function ShareGift({ data, from, to, onClose }: { data: GiftData; from: string; to: string; onClose: () => void }) {
  const { t, fmt, locale } = useT();
  const [qr, setQr] = useState(false);
  const [copied, setCopied] = useState(false);
  const { data: shareable, removed } = stripLocalPhotos(data);
  const url = encodeGiftLink({ v: 1, from, to, data: shareable, lang: locale });
  const message = fmt(t.share.message, { name: to, from, url });
  const tooLong = url.length > MAX_LINK_LENGTH;

  const button = (label: string, onPress: () => void, primary?: boolean) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, minWidth: 140, backgroundColor: primary ? '#B0245A' : '#FFFFFF', borderWidth: primary ? 0 : 1, borderColor: '#EEDCD8', borderRadius: 999, paddingVertical: 13, alignItems: 'center', opacity: pressed ? 0.85 : 1 })}>
      <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 14, color: primary ? '#FFF6F0' : '#24121B' }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ backgroundColor: '#FFF6F0', borderRadius: 26, padding: 20, gap: 12, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 20, elevation: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, color: '#6E5963' }}>{t.share.kicker}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t.common.close} onPress={onClose} hitSlop={12}>
          <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 16, color: '#6E5963' }}>✕</Text>
        </Pressable>
      </View>
      <Text style={{ fontFamily: fonts.title, fontSize: 24, lineHeight: 29, color: '#24121B' }}>
        {t.share.titleA} <Text style={{ fontFamily: fonts.titleItalic, color: '#B0245A' }}>{fmt(t.share.titleB, { name: to })}</Text>
      </Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: '#6E5963' }}>{t.share.body}</Text>
      {removed ? <Text style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: '#B0245A' }}>{fmt(t.share.photosStay, { n: removed })}</Text> : null}
      {tooLong ? <Text style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: '#B0245A' }}>{t.share.tooLong}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {button(
          t.share.whatsapp,
          async () => {
            const wa = `whatsapp://send?text=${encodeURIComponent(message)}`;
            if (await Linking.canOpenURL(wa).catch(() => false)) Linking.openURL(wa);
            else Share.share({ message });
          },
          true,
        )}
        {button(t.share.other, () => Share.share({ message, url }))}
        {button(copied ? t.common.copied : t.share.copy, async () => {
          await Clipboard.setStringAsync(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        })}
        {button(qr ? t.share.hideQr : t.share.qr, () => setQr(!qr))}
      </View>
      {qr ? (
        <View style={{ alignItems: 'center', gap: 8, paddingTop: 6 }}>
          <View style={{ backgroundColor: '#FFFFFF', padding: 14, borderRadius: 16 }}>
            <QRCode value={url} size={200} color="#2A0F1F" backgroundColor="#FFFFFF" ecl="L" />
          </View>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#6E5963', textAlign: 'center' }}>{t.share.qrHint}</Text>
        </View>
      ) : null}
    </View>
  );
}
