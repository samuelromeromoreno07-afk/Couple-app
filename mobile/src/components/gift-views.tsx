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
const INK = '#2A0F1F';
const CREAM = '#FFF6F0';
const line = { borderWidth: stroke.line, borderColor: 'rgba(42,15,31,0.12)' };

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
    case 'constelaciones':
      return <Constellations data={data} />;
    case 'globos':
      return <Balloons data={data} />;
    case 'tarro':
      return <Jar data={data} />;
    case 'galleta':
      return <Cookie data={data} />;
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

  const breakSeal = () => {
    flap.set(withTiming(1, { duration: 500 }));
    lift.set(withSpring(1, { damping: 12 }));
    setTimeout(() => setOpened(true), 650);
  };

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
        accessibilityLabel={t.giftFlow.sello.hold}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => breakSeal()}
        delayLongPress={600}
        onLongPress={breakSeal}
        style={{ width: 300, height: 200 }}>
        <Animated.View style={letterStyle}>
          <View style={{ width: 300, height: 200, borderRadius: radius.md, backgroundColor: '#FBE3E9', ...line, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 16 }}>
            <T bold size={20}>
              {data.to}
            </T>
          </View>
        </Animated.View>
        <Animated.View
          style={[
            { position: 'absolute', top: 0, left: 0, right: 0, height: 100, backgroundColor: '#D9577F', ...line, borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md, transformOrigin: 'top' },
            flapStyle,
          ]}
        />
        {/* Sello de lacre */}
        <View pointerEvents="none" style={{ position: 'absolute', left: 120, top: 70, width: 60, height: 60, borderRadius: 30, backgroundColor: '#C8372D', ...line, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="heart" size={26} color="#7A1F18" fill="#E0574C" />
        </View>
      </Pressable>
      <T center>{t.giftFlow.sello.hold}</T>
    </View>
  );
}

/* ─────────────── Álbum con canción ─────────────── */
function Album({ data }: { data: Extract<GiftData, { template: 'album' }> }) {
  const { t, fmt } = useT();
  const [page, setPage] = useState(0);
  const p = data.pages[page];
  const tones = ['#D9CCF2', '#BFE3CF', '#F2C46D', '#CFE2F4', '#F2B8C6'];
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
                <View style={{ width: 14, height: 20, borderRadius: 10, backgroundColor: lit ? '#F2C46D' : 'transparent', borderWidth: lit ? 2 : 0, borderColor: 'rgba(42,15,31,0.12)', marginBottom: 2 }} />
                <View style={{ width: 10, height: 34, backgroundColor: i % 2 ? '#D9CCF2' : '#BFE3CF', ...line, borderWidth: 1 }} />
              </Pressable>
            );
          })}
        </View>
        {/* Pisos */}
        <View style={{ width: 230, height: 70, backgroundColor: '#F2B8C6', ...line, borderRadius: 18 }}>
          <View style={{ position: 'absolute', top: 10, left: 0, right: 0, height: 12, backgroundColor: CREAM, borderTopWidth: 2, borderBottomWidth: 2, borderColor: 'rgba(42,15,31,0.12)' }} />
        </View>
        <View style={{ width: 280, height: 80, marginTop: -4, backgroundColor: '#F2C46D', ...line, borderRadius: 20 }}>
          <View style={{ position: 'absolute', top: 14, left: 0, right: 0, height: 12, backgroundColor: CREAM, borderTopWidth: 2, borderBottomWidth: 2, borderColor: 'rgba(42,15,31,0.12)' }} />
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
        style={{ width: '100%', aspectRatio: 1.6, borderRadius: radius.lg, ...line, overflow: 'hidden', backgroundColor: '#BFE3CF', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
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
      <View style={{ aspectRatio: 1.1, borderRadius: radius.lg, ...line, overflow: 'hidden', backgroundColor: '#CFE2F4' }}>
        {/* Tierra y caminos */}
        <View style={{ position: 'absolute', left: '-10%', top: '8%', width: '75%', height: '70%', borderRadius: 120, backgroundColor: '#BFE3CF', ...line }} />
        <View style={{ position: 'absolute', right: '-12%', bottom: '-10%', width: '70%', height: '60%', borderRadius: 140, backgroundColor: '#F2C9A0', ...line }} />
        <View style={{ position: 'absolute', left: '10%', top: '50%', width: '80%', height: 0, borderTopWidth: 3, borderStyle: 'dashed', borderColor: 'rgba(42,15,31,0.12)', transform: [{ rotate: '-18deg' }] }} />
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
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: on ? '#D9577F' : CREAM, ...line, alignItems: 'center', justifyContent: 'center' }}>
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
  const tones = ['#F2C46D', '#D9CCF2', '#BFE3CF', '#CFE2F4', '#F2B8C6'];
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
            <View style={{ width: 0, borderLeftWidth: 2.5, borderStyle: 'dashed', borderColor: 'rgba(42,15,31,0.12)' }} />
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

/* ─────────────── Constelaciones ─────────────── */
const STAR_SPOTS = [
  [16, 18], [70, 12], [44, 30], [84, 36], [24, 50], [60, 54], [12, 78], [40, 72], [78, 70], [52, 88], [88, 90], [30, 92],
];
function Constellations({ data }: { data: Extract<GiftData, { template: 'constelaciones' }> }) {
  const { t, fmt } = useT();
  const [found, setFound] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const all = found.length === data.stars.length;
  const dust = Array.from({ length: 40 }, (_, i) => [(i * 37) % 100, (i * 61) % 100, (i % 3) + 1]);
  return (
    <View style={{ gap: 12 }}>
      <T size={22} bold center>
        {data.title}
      </T>
      <View style={{ aspectRatio: 0.9, borderRadius: radius.lg, ...line, overflow: 'hidden', backgroundColor: '#1D1530' }}>
        {dust.map(([x, y, r], i) => (
          <View key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: r, height: r, borderRadius: r, backgroundColor: '#F5EBDD', opacity: 0.5 }} />
        ))}
        {/* Líneas entre las estrellas encontradas */}
        {data.stars.map((s, i) => {
          const [x, y] = STAR_SPOTS[i % STAR_SPOTS.length];
          const on = found.includes(i);
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`★ ${i + 1}`}
              onPress={() => {
                setActive(i);
                if (!on) setFound([...found, i]);
              }}
              style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, marginLeft: -22, marginTop: -22, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="sparkle" size={on ? 34 : 24} color={on ? '#F2C46D' : '#F5EBDD'} fill={on ? '#F2C46D' : 'transparent'} strokeWidth={2} />
            </Pressable>
          );
        })}
      </View>
      <T center>{all ? '' : found.length ? fmt(t.giftFlow.constelaciones.found, { n: found.length, total: data.stars.length }) : t.giftFlow.constelaciones.tap}</T>
      {active !== null ? (
        <Animated.View key={active} entering={ZoomIn.springify().damping(12)}>
          <Moment m={data.stars[active]} tone="#F2C46D" />
        </Animated.View>
      ) : null}
      {all && data.ending ? (
        <Animated.View entering={FadeIn.duration(600)}>
          <Paper>
            <T size={18} bold center>
              {data.ending}
            </T>
          </Paper>
        </Animated.View>
      ) : null}
    </View>
  );
}

function Moment({ m, tone }: { m: { photo?: string; text: string }; tone: string }) {
  return (
    <View style={{ backgroundColor: CREAM, ...line, borderRadius: radius.lg, padding: 12, gap: 10 }}>
      {m.photo ? (
        <View style={{ aspectRatio: 1.2, borderRadius: radius.md, ...line, borderWidth: 1, overflow: 'hidden', backgroundColor: tone }}>
          <Image source={{ uri: m.photo }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        </View>
      ) : null}
      {m.text ? (
        <T size={17} center>
          {m.text}
        </T>
      ) : null}
    </View>
  );
}

/* ─────────────── Globos ─────────────── */
const BALLOON_TONES = ['#D9577F', '#D9CCF2', '#F2C46D', '#BFE3CF', '#CFE2F4', '#F2B8C6'];
function Balloons({ data }: { data: Extract<GiftData, { template: 'globos' }> }) {
  const { t, fmt } = useT();
  const [popped, setPopped] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const left = data.balloons.length - popped.length;
  return (
    <View style={{ gap: 12 }}>
      <T size={22} bold center>
        {data.title}
      </T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14, backgroundColor: '#CFE2F4', ...line, borderRadius: radius.lg, paddingVertical: 20, paddingHorizontal: 8 }}>
        {data.balloons.map((b, i) => {
          const isPopped = popped.includes(i);
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`🎈 ${i + 1}`}
              disabled={isPopped}
              onPress={() => {
                setPopped([...popped, i]);
                setLast(i);
              }}
              style={{ width: 78, height: 120, alignItems: 'center' }}>
              {isPopped ? (
                <Animated.View entering={ZoomIn} style={{ width: 64, height: 64, borderRadius: 16, ...line, borderWidth: 1, overflow: 'hidden', backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center', marginTop: 16 }}>
                  {b.photo ? <Image source={{ uri: b.photo }} style={{ width: '100%', height: '100%' }} /> : <Icon name="heart" size={26} color={INK} fill={BALLOON_TONES[i % BALLOON_TONES.length]} />}
                </Animated.View>
              ) : (
                <>
                  <View style={{ width: 66, height: 82, borderRadius: 40, backgroundColor: BALLOON_TONES[i % BALLOON_TONES.length], ...line }}>
                    <View style={{ position: 'absolute', left: 14, top: 12, width: 12, height: 20, borderRadius: 8, backgroundColor: CREAM, opacity: 0.7 }} />
                  </View>
                  <View style={{ width: 10, height: 8, backgroundColor: INK, borderRadius: 2, marginTop: -2 }} />
                  <View style={{ width: 2, height: 26, backgroundColor: INK }} />
                </>
              )}
            </Pressable>
          );
        })}
      </View>
      <T center>{left ? (popped.length ? fmt(t.giftFlow.globos.left, { n: left }) : t.giftFlow.globos.pop) : ''}</T>
      {last !== null ? (
        <Animated.View key={last} entering={ZoomIn.springify().damping(12)}>
          <Moment m={data.balloons[last]} tone={BALLOON_TONES[last % BALLOON_TONES.length]} />
        </Animated.View>
      ) : null}
    </View>
  );
}

/* ─────────────── Tarro de razones ─────────────── */
function Jar({ data }: { data: Extract<GiftData, { template: 'tarro' }> }) {
  const { t, fmt } = useT();
  const [order] = useState(() => data.reasons.map((_, i) => i).sort(() => Math.random() - 0.5));
  const [shown, setShown] = useState(0);
  const current = shown > 0 ? data.reasons[order[shown - 1]] : null;
  const left = data.reasons.length - shown;
  return (
    <View style={{ gap: 14, alignItems: 'center' }}>
      <T size={22} bold center>
        {data.title}
      </T>
      {/* Tarro con notas dobladas */}
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 130, height: 22, borderRadius: 8, backgroundColor: '#DDA97A', ...line }} />
        <View style={{ width: 190, height: 220, marginTop: -4, borderRadius: 40, borderTopLeftRadius: 24, borderTopRightRadius: 24, ...line, backgroundColor: '#E9F4FF', overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap-reverse', alignContent: 'flex-start', padding: 12, gap: 6 }}>
          {Array.from({ length: left }, (_, i) => (
            <View key={i} style={{ width: 34, height: 22, borderRadius: 4, backgroundColor: BALLOON_TONES[i % BALLOON_TONES.length], borderWidth: 1, borderColor: 'rgba(42,15,31,0.12)', transform: [{ rotate: `${((i * 37) % 40) - 20}deg` }] }} />
          ))}
        </View>
      </View>
      {current ? (
        <Animated.View key={shown} entering={ZoomIn.springify().damping(12)} style={{ width: '100%' }}>
          <View style={{ backgroundColor: '#FFF6F0', ...line, borderRadius: radius.md, padding: 18, transform: [{ rotate: '-1.5deg' }] }}>
            <T size={18} center>
              {current}
            </T>
          </View>
        </Animated.View>
      ) : null}
      {left > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => setShown(shown + 1)} style={{ backgroundColor: INK, borderRadius: radius.pill, paddingHorizontal: 22, paddingVertical: 14 }}>
          <Text style={{ fontFamily: fonts.bodyExtra, color: CREAM, fontSize: 16 }}>{shown ? t.giftFlow.tarro.again : t.giftFlow.tarro.pull}</Text>
        </Pressable>
      ) : (
        <T center>{t.giftFlow.tarro.empty}</T>
      )}
      {left > 0 && shown > 0 ? <T center>{fmt(t.giftFlow.tarro.left, { n: left })}</T> : null}
    </View>
  );
}

/* ─────────────── Galleta de la fortuna ─────────────── */
function Cookie({ data }: { data: Extract<GiftData, { template: 'galleta' }> }) {
  const { t, fmt } = useT();
  const [taps, setTaps] = useState(0);
  const cracked = taps >= 3;
  const shake = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.value}deg` }] }));
  const half = (side: 'l' | 'r') => (
    <View
      style={{
        width: 110,
        height: 90,
        backgroundColor: '#F2C06B',
        ...line,
        borderTopLeftRadius: side === 'l' ? 90 : 20,
        borderTopRightRadius: side === 'r' ? 90 : 20,
        borderBottomLeftRadius: side === 'l' ? 60 : 10,
        borderBottomRightRadius: side === 'r' ? 60 : 10,
        transform: [{ rotate: cracked ? (side === 'l' ? '-24deg' : '24deg') : '0deg' }, { translateX: cracked ? (side === 'l' ? -18 : 18) : 0 }],
      }}
    />
  );
  return (
    <View style={{ gap: 16, alignItems: 'center' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.giftFlow.galleta.tap}
        disabled={cracked}
        onPress={() => {
          shake.set(withTiming(taps % 2 ? -8 : 8, { duration: 80 }, () => {
            shake.set(withSpring(0));
          }));
          setTaps(taps + 1);
        }}>
        <Animated.View style={[{ flexDirection: 'row', gap: cracked ? 30 : 0, paddingVertical: 30 }, style]}>
          {half('l')}
          {half('r')}
        </Animated.View>
      </Pressable>
      {cracked ? (
        <Animated.View entering={ZoomIn.springify().damping(10)} style={{ width: '100%' }}>
          <View style={{ backgroundColor: '#FFFFFF', ...line, borderRadius: 6, paddingVertical: 16, paddingHorizontal: 18 }}>
            <T size={18} center>
              {data.message}
            </T>
          </View>
        </Animated.View>
      ) : (
        <T center>{taps ? fmt(t.giftFlow.galleta.taps, { n: 3 - taps }) : t.giftFlow.galleta.tap}</T>
      )}
    </View>
  );
}

/** Portada antes de abrir: «Alguien ha hecho esto para ti». */
export function GiftCover({ from, title, song, onStart }: { from: string; title: string; song?: string; onStart: () => void }) {
  const { t, fmt } = useT();
  return (
    <View style={{ backgroundColor: INK, borderRadius: radius.lg, padding: 26, gap: 16, alignItems: 'center' }}>
      <Icon name="gift" size={54} color={CREAM} fill="#D9577F" />
      <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 12, letterSpacing: 1, color: '#D9CCF2' }}>{fmt(t.giftFlow.cover.madeFor, { name: from }).toUpperCase()}</Text>
      <Text style={{ fontFamily: fonts.titleBold, fontSize: 30, lineHeight: 34, color: CREAM, textAlign: 'center' }}>{title}</Text>
      {song ? <SongChip song={song} light /> : null}
      <Pressable accessibilityRole="button" onPress={onStart} style={{ backgroundColor: '#B0245A', borderRadius: radius.pill, paddingHorizontal: 28, paddingVertical: 15 }}>
        <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 16, color: CREAM }}>{t.giftFlow.cover.start}</Text>
      </Pressable>
    </View>
  );
}

export function SongChip({ song, light }: { song: string; light?: boolean }) {
  const { t, fmt } = useT();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', backgroundColor: light ? CREAM : INK, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 6 }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: light ? INK : CREAM, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: light ? CREAM : INK }} />
      </View>
      <Text style={{ fontFamily: fonts.bodyExtra, color: light ? INK : CREAM, fontSize: 13 }}>{fmt(t.giftFlow.album.listen, { song })}</Text>
    </View>
  );
}
