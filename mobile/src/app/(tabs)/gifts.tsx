import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Badge, Card, Row, Screen, Txt } from '@/components/ui';
import { useT } from '@/i18n';
import { space } from '@/theme';

const TEMPLATES = [
  { id: 'carta', emoji: '💌', ready: true, free: true },
  { id: 'album', emoji: '📖', ready: false, free: false },
  { id: 'tarta', emoji: '🎂', ready: false, free: false },
  { id: 'rasca', emoji: '🎟️', ready: false, free: false },
  { id: 'mapa', emoji: '🗺️', ready: false, free: false },
  { id: 'vales', emoji: '🎫', ready: false, free: false },
] as const;

export default function Gifts() {
  const { t } = useT();
  return (
    <Screen>
      <Txt variant="title">{t.gifts.title}</Txt>
      <Txt variant="muted">{t.gifts.subtitle}</Txt>
      {TEMPLATES.map((tpl) => {
        const copy = t.gifts.templates[tpl.id];
        return (
          <Card key={tpl.id} tone={tpl.ready ? 'primary' : 'surface'} onPress={tpl.ready ? () => router.push('/gift-letter') : undefined}>
            <Row gap={space.md}>
              <Text style={{ fontSize: 40 }}>{tpl.emoji}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Txt variant="h3">{copy.name}</Txt>
                  {tpl.free ? <Badge tone="sage" label={t.common.free} /> : <Badge label={t.common.premium} />}
                </Row>
                <Txt variant="muted">{copy.desc}</Txt>
                <Txt variant="bodyBold">{tpl.ready ? `${t.gifts.create} ›` : t.gifts.soon}</Txt>
              </View>
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
