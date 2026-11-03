import { router } from 'expo-router';
import { useState } from 'react';

import { Button, Input, Screen, Txt } from '@/components/ui';
import { transport, useApp } from '@/data/store';
import { TransportError } from '@/data/transport';
import { useT } from '@/i18n';
import { fonts } from '@/theme';

export default function Join() {
  const { t } = useT();
  const joinCouple = useApp((s) => s.joinCouple);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen edges={['top', 'bottom']}>
      <Button variant="ghost" title={`← ${t.common.back}`} onPress={() => router.back()} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />
      <Txt variant="title">{t.join.title}</Txt>
      <Txt variant="muted">{t.join.subtitle}</Txt>
      <Input
        value={code}
        onChangeText={(v) => {
          setCode(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
          setError(null);
        }}
        placeholder={t.join.codePh}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={6}
        error={error}
        style={{ fontFamily: fonts.titleBold, fontSize: 28, letterSpacing: 8, textAlign: 'center' }}
      />
      {transport.mode === 'demo' ? <Txt variant="muted">{t.join.demoHint}</Txt> : null}
      <Button
        title={t.join.join}
        disabled={code.length !== 6}
        onPress={async () => {
          try {
            await joinCouple(code);
          } catch (e) {
            setError(e instanceof TransportError && e.code === 'invalid_code' ? t.join.invalid : String((e as Error).message));
          }
        }}
      />
    </Screen>
  );
}
