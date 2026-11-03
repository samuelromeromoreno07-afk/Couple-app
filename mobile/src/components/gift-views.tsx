import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { Pressable, Text, View, type GestureResponderEvent } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';

import type { GiftData } from '@/game/types';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, radius, stroke } from '@/theme';

import { Icon } from './icons';

/**
 * Cómo se vive cada regalo al abrirlo. Es la misma experiencia que tendrá la
 * web de regalos (que se abre con un enlace sin tener la app).
 */
const INK = '#2E1F3A';
const CREAM = '#FFF6EC';
const line = { borderWidth: stroke.line, borderColor: INK };

export function GiftView({
  data,
  from,
  redeemed = [],
  onRedeem,
}: {
  data: GiftData;
  from: string;
  redeemed?: number[];
  /** Solo quien recibe los vales puede canjearlos. */
  onRedeem?: (index: number) => void;
}) {
  switch (data.template) {
    case 'carta':
      return <Letter data={data} from={from} />;
    case 'album':
      return <Album data={data} />;
    case 'tarta':
      return <Cake data={data} />;
    case 'rasca':
      return <Scratch data={data} />;
    case 'mapa':
      return <OurMap data={data} />;
    case 'vales':
      return <Coupons data={data} redeemed={redeemed} onRedeem={onRedeem} />;
  }
}

function Paper({ children }: { children: React.ReactNode }) {
  return <View style={{ backgroundColor: CREAM, ...line, borderRadius: radius.lg, padding: 20, gap: 10 }}>{children}</View>;
}

const T = ({ children, size = 16, bold, center }: { children: React.ReactNode; size?: number; bold?: boolean; center?: boolean }) => (
  <Text style={{ fontFamily: bold ? fonts.titleBold : fonts.body, fontSize: size, lineHeight: size * 1.35, color: BLOCK_TEXT, textAlign: center ? 'center' : 'left' }}>
    {children}
  </Text>
);

/* ─────────────── Carta que se abre ─────────────── */
function Letter({ data, from }: { data: Extract<GiftData, { template: 'carta' }>; from: string }) {
  const { t, fmt } = useT();
  const [opened, setOpened] = useState(false);
  const flap = useSharedValue(0);
  const lift = useSharedValue(0);
  const flapStyle = useAnimatedStyle(() => ({ transform: [{ perspective: 600 }, { rotateX: `${flap.value * 180}deg` }] }));
  const letterStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.value * 50 }] }));

  if (opened)
    return (
      <Animated.View entering={FadeIn.duration(600)}>
        <Paper>
          <T size={24} bold>
            {data.to ? `${data.to},` : ''}
          </T>
          <T size={18}>{data.body}</T>
          <View style={{ alignItems: 'flex-end' }}>
            <T bold>{fmt(t.gifts.from, { name: from })}</T>
          </View>
        </Paper>
      </Animated.View>
    );

  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.gifts.tapToOpen}
        onPress={() => {
          flap.set(withTiming(1, { duration: 500 }));
          lift.set(withSpring(1, { damping: 12 }));
          setTimeout(() => setOpened(true), 650);
        }}
        style={{ width: 300, height: 200 }}>
        <Animated.View style={letterStyle}>
          <View style={{ width: 300, height: 200, borderRadius: radius.md, backgroundColor: '#FFD6CE', ...line, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="heart" size={48} color={INK} fill="#FF7A66" />
            <T bold size={20}>
              {data.to}
            </T>
          </View>
        </Animated.View>
        <Animated.View
          style={[
            { position: 'absolute', top: 0, left: 0, right: 0, height: 100, backgroundColor: '#FF7A66', ...line, borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md, transformOrigin: 'top' },
            flapStyle,
          ]}
        />
      </Pressable>
      <T center>{t.gifts.tapToOpen}</T>
    </View>
  );
}

/* ─────────────── Álbum con canción ─────────────── */
function Album({ data }: { data: Extract<GiftData, { template: 'album' }> }) {
  const { t, fmt } = useT();
  const [page, setPage] = useState(0);
  const p = data.pages[page];
  const tones = ['#CDBEFF', '#93E2C3', '#FFD36E', '#BFE4FF', '#FF9C8C'];
  return (
    <View style={{ gap: 12 }}>
      <T size={24} bold center>
        {data.title}
      </T>
      {data.song ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', backgroundColor: INK, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 6 }}>
          <Icon name="play" size={16} color={CREAM} />
          <Text style={{ fontFamily: fonts.bodyExtra, color: CREAM, fontSize: 13 }}>{fmt(t.giftFlow.album.listen, { song: data.song })}</Text>
        </View>
      ) : null}
      <Animated.View key={page} entering={FadeIn.duration(350)}>
        <Paper>
          <View style={{ aspectRatio: 1, borderRadius: radius.md, ...line, overflow: 'hidden', backgroundColor: tones[page % tones.length], alignItems: 'center', justifyContent: 'center' }}>
            {p.photo ? <Image source={{ uri: p.photo }} style={{ width: '100%', height: '100%' }} contentFit="cover" /> : <Icon name="heart" size={64} color={INK} fill={CREAM} />}
          </View>
          <T size={17} center>
            {p.caption}
          </T>
          <T size={12} center>
            {fmt(t.giftFlow.album.page, { n: page + 1 })} / {data.pages.length}
          </T>
        </Paper>
      </Animated.View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <RoundButton label="←" disabled={page === 0} onPress={() => setPage(page - 1)} />
        <RoundButton label="→" disabled={page === data.pages.length - 1} onPress={() => setPage(page + 1)} />
      </View>
    </View>
  );
}

function RoundButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={{ width: 56, height: 56, borderRadius: 28, ...line, borderBottomWidth: 5, backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.35 : 1 }}>
      <Text style={{ fontFamily: fonts.titleBold, fontSize: 22, color: INK }}>{label}</Text>
    </Pressable>
  );
}

/* ─────────────── Tarta para soplar ─────────────── */
function Cake({ data }: { data: Extract<GiftData, { template: 'tarta' }> }) {
  const { t } = useT();
  const [out, setOut] = useState<number[]>([]);
  const done = out.length >= data.candles;
  return (
    <View style={{ alignItems: 'center', gap: 14 }}>
      <T size={22} bold center>
        {data.occasion}
      </T>
      <View style={{ alignItems: 'center' }}>
        {/* Velas */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: -2, zIndex: 1 }}>
          {Array.from({ length: data.candles }, (_, i) => {
            const lit = !out.includes(i);
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`${t.giftFlow.tarta.candles} ${i + 1}`}
                onPress={() => lit && setOut([...out, i])}
                style={{ alignItems: 'center', width: 22 }}>
                <View style={{ width: 14, height: 20, borderRadius: 10, backgroundColor: lit ? '#FFD36E' : 'transparent', borderWidth: lit ? 2 : 0, borderColor: INK, marginBottom: 2 }} />
                <View style={{ width: 10, height: 34, backgroundColor: i % 2 ? '#CDBEFF' : '#93E2C3', ...line, borderWidth: 2 }} />
              </Pressable>
            );
          })}
        </View>
        {/* Pisos */}
        <View style={{ width: 230, height: 70, backgroundColor: '#FF9C8C', ...line, borderRadius: 18 }}>
          <View style={{ position: 'absolute', top: 10, left: 0, right: 0, height: 12, backgroundColor: CREAM, borderTopWidth: 2, borderBottomWidth: 2, borderColor: INK }} />
        </View>
        <View style={{ width: 280, height: 80, marginTop: -4, backgroundColor: '#FFD36E', ...line, borderRadius: 20 }}>
          <View style={{ position: 'absolute', top: 14, left: 0, right: 0, height: 12, backgroundColor: CREAM, borderTopWidth: 2, borderBottomWidth: 2, borderColor: INK }} />
        </View>
        <View style={{ width: 320, height: 16, marginTop: -4, backgroundColor: '#DDA97A', ...line, borderRadius: 8 }} />
      </View>
      {done ? (
        <Animated.View entering={ZoomIn.springify().damping(9)} style={{ width: '100%' }}>
          <Paper>
            <T size={22} bold center>
              {t.giftFlow.tarta.allOut}
            </T>
            <T size={17} center>
              {data.message}
            </T>
          </Paper>
        </Animated.View>
      ) : (
        <T center>{t.giftFlow.tarta.blow}</T>
      )}
    </View>
  );
}

/* ─────────────── Rasca y gana ─────────────── */
const COLS = 8;
const ROWS = 5;
function Scratch({ data }: { data: Extract<GiftData, { template: 'rasca' }> }) {
  const { t } = useT();
  const [cleared, setCleared] = useState<Set<number>>(() => new Set());
  const size = useRef({ w: 320, h: 200 });
  const revealed = cleared.size >= COLS * ROWS * 0.55;

  const scratch = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;
    const c = Math.floor((locationX / size.current.w) * COLS);
    const r = Math.floor((locationY / size.current.h) * ROWS);
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
    const idx = r * COLS + c;
    if (cleared.has(idx)) return;
    const next = new Set(cleared);
    // Un dedo rasca también las casillas vecinas
    for (const [dc, dr] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cc = c + dc;
      const rr = r + dr;
      if (cc >= 0 && rr >= 0 && cc < COLS && rr < ROWS) next.add(rr * COLS + cc);
    }
    setCleared(next);
  };

  return (
    <View style={{ gap: 12, alignItems: 'center' }}>
      <View
        onLayout={(e) => (size.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={scratch}
        onResponderMove={scratch}
        accessibilityRole="button"
        accessibilityLabel={t.giftFlow.rasca.scratch}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => setCleared(new Set(Array.from({ length: COLS * ROWS }, (_, i) => i)))}
        style={{ width: '100%', aspectRatio: 1.6, borderRadius: radius.lg, ...line, overflow: 'hidden', backgroundColor: '#93E2C3', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <T size={13} bold center>
          {t.giftFlow.rasca.won.toUpperCase()}
        </T>
        <T size={24} bold center>
          {data.prize}
        </T>
        {!revealed ? (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row', flexWrap: 'wrap' }}>
            {Array.from({ length: COLS * ROWS }, (_, i) => (
              <View key={i} style={{ width: `${100 / COLS}%`, height: `${100 / ROWS}%`, backgroundColor: cleared.has(i) ? 'transparent' : i % 2 ? '#B9B3C9' : '#C7C1D6' }} />
            ))}
          </View>
        ) : null}
      </View>
      {revealed && data.message ? (
        <Animated.View entering={FadeIn} style={{ width: '100%' }}>
          <Paper>
            <T size={17} center>
              {data.message}
            </T>
          </Paper>
        </Animated.View>
      ) : (
        <T center>{revealed ? '' : t.giftFlow.rasca.scratch}</T>
      )}
    </View>
  );
}

/* ─────────────── Nuestro mapa ─────────────── */
function OurMap({ data }: { data: Extract<GiftData, { template: 'mapa' }> }) {
  const [active, setActive] = useState(0);
  // Posiciones fijas y repartidas: no es un mapa real ni muestra ubicaciones exactas.
  const spots = [
    [18, 22], [62, 16], [40, 48], [78, 44], [22, 70], [58, 76], [84, 80], [10, 46],
  ];
  return (
    <View style={{ gap: 12 }}>
      <T size={22} bold center>
        {data.title}
      </T>
      <View style={{ aspectRatio: 1.1, borderRadius: radius.lg, ...line, overflow: 'hidden', backgroundColor: '#BFE4FF' }}>
        {/* Tierra y caminos */}
        <View style={{ position: 'absolute', left: '-10%', top: '8%', width: '75%', height: '70%', borderRadius: 120, backgroundColor: '#93E2C3', ...line }} />
        <View style={{ position: 'absolute', right: '-12%', bottom: '-10%', width: '70%', height: '60%', borderRadius: 140, backgroundColor: '#F2C9A0', ...line }} />
        <View style={{ position: 'absolute', left: '10%', top: '50%', width: '80%', height: 0, borderTopWidth: 3, borderStyle: 'dashed', borderColor: INK, transform: [{ rotate: '-18deg' }] }} />
        {data.places.map((p, i) => {
          const [x, y] = spots[i % spots.length];
          const on = i === active;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={p.name}
              onPress={() => setActive(i)}
              style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, marginLeft: -18, marginTop: -36, alignItems: 'center' }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: on ? '#FF7A66' : CREAM, ...line, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.titleBold, color: INK }}>{i + 1}</Text>
              </View>
              <View style={{ width: 3, height: 10, backgroundColor: INK }} />
            </Pressable>
          );
        })}
      </View>
      <Animated.View key={active} entering={FadeIn}>
        <Paper>
          <T size={20} bold>
            {active + 1}. {data.places[active]?.name}
          </T>
          <T>{data.places[active]?.note}</T>
        </Paper>
      </Animated.View>
    </View>
  );
}

/* ─────────────── Vales de amor ─────────────── */
function Coupons({ data, redeemed, onRedeem }: { data: Extract<GiftData, { template: 'vales' }>; redeemed: number[]; onRedeem?: (i: number) => void }) {
  const { t } = useT();
  const tones = ['#FFD36E', '#CDBEFF', '#93E2C3', '#BFE4FF', '#FF9C8C'];
  return (
    <View style={{ gap: 12 }}>
      <T size={22} bold center>
        {data.title}
      </T>
      {data.coupons.map((c, i) => {
        const used = redeemed.includes(i);
        return (
          <View key={i} style={{ flexDirection: 'row', ...line, borderRadius: radius.md, overflow: 'hidden', backgroundColor: tones[i % tones.length], opacity: used ? 0.55 : 1 }}>
            <View style={{ flex: 1, padding: 16, gap: 4 }}>
              <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 11, letterSpacing: 1, color: BLOCK_TEXT }}>VALE Nº {i + 1}</Text>
              <T size={18} bold>
                {c}
              </T>
            </View>
            <View style={{ width: 0, borderLeftWidth: 2.5, borderStyle: 'dashed', borderColor: INK }} />
            <View style={{ width: 104, alignItems: 'center', justifyContent: 'center', padding: 8 }}>
              {used ? (
                <Text style={{ fontFamily: fonts.bodyExtra, color: BLOCK_TEXT, fontSize: 13 }}>{t.giftFlow.vales.redeemed}</Text>
              ) : onRedeem ? (
                <Pressable accessibilityRole="button" onPress={() => onRedeem(i)} style={{ backgroundColor: INK, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 }}>
                  <Text style={{ fontFamily: fonts.bodyExtra, color: CREAM, fontSize: 13 }}>{t.giftFlow.vales.redeem}</Text>
                </Pressable>
              ) : (
                <Icon name="heart" size={26} color={INK} fill={CREAM} />
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
