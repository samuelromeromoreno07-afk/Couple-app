import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, View, type GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Button, Row, Screen, Txt } from '@/components/ui';
import { useCouple } from '@/data/hooks';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { radius, space, useColors } from '@/theme';

const COLORS = ['#5B4636', '#FF7A6B', '#B9A7E8', '#A8C3A0', '#FFC86B', '#6BA6FF'];
const SIZE = 300; // coordenadas del lienzo; se escala al ancho de la pantalla
const MAX_LEN = 5800;

/** Dibujo rápido que llega a tu pareja (y a su widget de nota). */
export default function Doodle() {
  const { t } = useT();
  const c = useColors();
  const { partnerName } = useCouple();
  const publish = useApp((s) => s.publish);
  const [color, setColor] = useState(COLORS[1]);
  const [paths, setPaths] = useState('');
  const widthRef = useRef(SIZE);
  const pathsRef = useRef('');

  const add = (cmd: string) => {
    if (pathsRef.current.length + cmd.length > MAX_LEN) return;
    pathsRef.current += cmd;
    setPaths(pathsRef.current);
  };

  const point = (e: GestureResponderEvent, cmd: 'M' | 'L') => {
    const { locationX, locationY } = e.nativeEvent;
    const k = SIZE / widthRef.current;
    add(`${cmd}${Math.round(locationX * k)} ${Math.round(locationY * k)} `);
  };

  return (
    <Screen edges={['top', 'bottom']} scroll={false}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt variant="h2">✏️ {t.doodle.title}</Txt>
        <Button variant="ghost" title={t.common.close} onPress={() => router.back()} />
      </Row>
      <Txt variant="muted">{partnerName}</Txt>
      <View
        onLayout={(e) => (widthRef.current = e.nativeEvent.layout.width || SIZE)}
        style={{ width: '100%', aspectRatio: 1, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 2, borderColor: c.border, overflow: 'hidden' }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(e) => point(e, 'M')}
        onResponderMove={(e) => point(e, 'L')}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${SIZE} ${SIZE}`} pointerEvents="none">
          <Path d={paths || 'M0 0'} stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </View>
      <Row style={{ justifyContent: 'center' }}>
        {COLORS.map((col) => (
          <Pressable
            key={col}
            onPress={() => setColor(col)}
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: col, borderWidth: 3, borderColor: col === color ? c.text : 'transparent' }}
          />
        ))}
      </Row>
      <Row gap={space.sm}>
        <Button
          style={{ flex: 1 }}
          variant="secondary"
          title={t.doodle.clear}
          onPress={() => {
            pathsRef.current = '';
            setPaths('');
          }}
        />
        <Button
          style={{ flex: 2 }}
          title={t.doodle.send}
          disabled={!paths}
          onPress={async () => {
            await publish({ type: 'doodle', paths: pathsRef.current.trim(), color });
            router.back();
          }}
        />
      </Row>
    </Screen>
  );
}
