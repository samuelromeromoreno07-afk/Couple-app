import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, Share, View } from 'react-native';

import { PetView } from '@/components/pet';
import { Button, Card, Screen, Txt } from '@/components/ui';
import { simulatePartnerJoin, transport, useApp } from '@/data/store';
import { useT } from '@/i18n';
import { fonts, space, useColors } from '@/theme';

export default function Invite() {
  const { t, fmt } = useT();
  const c = useColors();
  const code = useApp((s) => s.code) ?? '';
  const coupleId = useApp((s) => s.coupleId) ?? '';
  const [copied, setCopied] = useState(false);
  const message = fmt(t.invite.message, { code });

  return (
    <Screen edges={['top', 'bottom']} contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center' }}>
        <PetView pet={null} egg size={140} />
      </View>
      <Txt variant="title" center>
        {t.invite.title}
      </Txt>
      <Txt center variant="muted">
        {t.invite.subtitle}
      </Txt>
      <Card
        tone="primary"
        style={{ alignItems: 'center' }}
        onPress={async () => {
          await Clipboard.setStringAsync(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}>
        <Txt style={{ fontFamily: fonts.titleBold, fontSize: 40, letterSpacing: 10 }} color={c.primary}>
          {code}
        </Txt>
        <Txt variant="small">{copied ? t.common.copied : t.common.copy}</Txt>
      </Card>
      <View style={{ gap: space.sm }}>
        <Button
          title={t.invite.whatsapp}
          onPress={async () => {
            const url = `whatsapp://send?text=${encodeURIComponent(message)}`;
            if (await Linking.canOpenURL(url)) await Linking.openURL(url);
            else await Share.share({ message });
          }}
        />
        <Button variant="secondary" title={t.invite.other} onPress={() => Share.share({ message })} />
      </View>
      <Txt center variant="muted">
        {t.invite.waiting}
      </Txt>
      {transport.mode === 'demo' ? (
        <Button variant="ghost" title={t.invite.demoSimulate} onPress={() => simulatePartnerJoin(coupleId)} />
      ) : null}
    </Screen>
  );
}
