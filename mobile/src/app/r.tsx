import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GiftView } from '@/components/gift-views';
import { Txt } from '@/components/ui';
import { decodeGiftLink } from '@/data/gift-link';
import { useApp } from '@/data/store';
import { LocaleOverride, useT } from '@/i18n';
import { fonts } from '@/theme';

/**
 * Página pública del regalo: se abre con el enlace en cualquier navegador,
 * sin cuenta ni app. Al final invita a responder con otro regalo o a bajarse Nido
 * (el momento en que un regalo trae usuarios nuevos).
 */
export default function PublicGift() {
  const { g } = useLocalSearchParams<{ g?: string }>();
  const link = decodeGiftLink(typeof g === 'string' ? g : undefined);
  // El regalo se abre en el idioma en que lo escribió quien lo regala
  return (
    <LocaleOverride.Provider value={link?.lang ?? null}>
      <PublicGiftScene link={link} />
    </LocaleOverride.Provider>
  );
}

function PublicGiftScene({ link }: { link: ReturnType<typeof decodeGiftLink> }) {
  const { t, fmt } = useT();
  const insets = useSafeAreaInsets();
  const coupleId = useApp((s) => s.coupleId);
  const [cta, setCta] = useState(false);

  if (!link)
    return (
      <View style={{ flex: 1, backgroundColor: '#FFF6F0', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 }}>
        <Txt variant="h2" center>
          {t.publicGift.broken}
        </Txt>
        <Txt variant="muted" center>
          {t.publicGift.brokenBody}
        </Txt>
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: '#20140E' }}>
      <GiftView data={link.data} from={link.from} to={link.to} />
      {/* Llamada final, plegada en una píldora para no tapar la escena */}
      <View style={{ position: 'absolute', top: insets.top + 12, right: 14 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setCta((v) => !v)}
          style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
          <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 13, color: '#2A0F1F' }}>{t.publicGift.reply}</Text>
        </Pressable>
      </View>
      {cta ? (
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 90, backgroundColor: '#FFF6F0', borderRadius: 24, padding: 20, gap: 10, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 20, elevation: 8 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, color: '#6E5963' }}>{fmt(t.publicGift.madeBy, { name: link.from }).toUpperCase()}</Text>
          <Text style={{ fontFamily: fonts.title, fontSize: 24, lineHeight: 29, color: '#24121B' }}>
            {t.publicGift.ctaA} <Text style={{ fontFamily: fonts.titleItalic, color: '#B0245A' }}>{fmt(t.publicGift.ctaB, { name: link.from })}</Text>
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: '#6E5963' }}>{t.publicGift.ctaBody}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => (coupleId ? router.replace('/gifts') : Platform.OS === 'web' ? Linking.openURL(t.publicGift.storeUrl) : router.replace('/welcome'))}
            style={{ backgroundColor: '#B0245A', borderRadius: 999, paddingVertical: 14, alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 15, color: '#FFF6F0' }}>{coupleId ? t.giftFlow.reply : t.publicGift.download}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
