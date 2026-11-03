import { Image } from 'expo-image';
import { useId, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View, type GestureResponderEvent } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { GiftData, GiftMoment } from '@/game/types';
import { useT } from '@/i18n';
import { fonts } from '@/theme';

/**
 * Regalos como escenas a pantalla completa, al estilo de Ethos: fondo con
 * textura, un objeto protagonista, pegatinas alrededor, «DE → PARA» en mono,
 * título en serif cursiva, la instrucción en una píldora y la firma «Hecho con Nido».
 * Es la misma experiencia que tendrá la web de regalos (se abre con un enlace).
 */

const INK = '#2A0F1F';
const CREAM = '#FFF8EF';
const HAND = '#3A2A33';

type Theme = 'wood' | 'night' | 'dots' | 'gingham' | 'paper' | 'stripes' | 'blush';
const DARK: Theme[] = ['wood', 'night'];

/* ─────────────── Fondos ─────────────── */
function Backdrop({ theme }: { theme: Theme }) {
  // Identificadores únicos: en web varios SVG con el mismo id se pisan entre sí
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (name: string) => `${name}${uid}`;
  return (
    <Svg style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 390 844">
      <Defs>
        <LinearGradient id={id('wood')} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7A4E2E" />
          <Stop offset="1" stopColor="#3A2213" />
        </LinearGradient>
        <RadialGradient id={id('woodGlow')} cx="0.5" cy="0.42" r="0.6">
          <Stop offset="0" stopColor="#FFD9A0" stopOpacity="0.35" />
          <Stop offset="1" stopColor="#FFD9A0" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={id('night')} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#0E0B26" />
          <Stop offset="0.6" stopColor="#272062" />
          <Stop offset="1" stopColor="#14112F" />
        </LinearGradient>
        <RadialGradient id={id('nightGlow')} cx="0.55" cy="0.45" r="0.55">
          <Stop offset="0" stopColor="#8C7BFF" stopOpacity="0.28" />
          <Stop offset="1" stopColor="#8C7BFF" stopOpacity="0" />
        </RadialGradient>
        <Pattern id={id('dots')} patternUnits="userSpaceOnUse" width="36" height="36">
          <Rect width="36" height="36" fill="#FFF8EE" />
          <Circle cx="9" cy="9" r="3" fill="#F7B6C8" />
          <Circle cx="27" cy="27" r="3" fill="#A9D3F5" />
          <Circle cx="27" cy="9" r="2.4" fill="#F6D58A" />
          <Circle cx="9" cy="27" r="2.4" fill="#B9E2C8" />
        </Pattern>
        <Pattern id={id('gingham')} patternUnits="userSpaceOnUse" width="40" height="40">
          <Rect width="40" height="40" fill="#FBE4EA" />
          <Rect width="20" height="40" fill="#F4C3D1" opacity="0.55" />
          <Rect width="40" height="20" fill="#F4C3D1" opacity="0.55" />
        </Pattern>
        <Pattern id={id('stripes')} patternUnits="userSpaceOnUse" width="34" height="34">
          <Rect width="34" height="34" fill="#FCEFF3" />
          <Rect width="17" height="34" fill="#F7DCE5" />
        </Pattern>
        <RadialGradient id={id('paperGlow')} cx="0.5" cy="0.35" r="0.75">
          <Stop offset="0" stopColor="#F8EFE2" />
          <Stop offset="1" stopColor="#E7D6BE" />
        </RadialGradient>
        <RadialGradient id={id('blushGlow')} cx="0.3" cy="0.2" r="0.9">
          <Stop offset="0" stopColor="#FFF1F3" />
          <Stop offset="1" stopColor="#F7D9E1" />
        </RadialGradient>
      </Defs>
      {theme === 'wood' ? (
        <>
          <Rect width="390" height="844" fill={`url(#${id('wood')})`} />
          {Array.from({ length: 9 }, (_, i) => (
            <Line key={i} x1="0" y1={60 + i * 95} x2="390" y2={40 + i * 97} stroke="#2A160A" strokeOpacity="0.18" strokeWidth="1.5" />
          ))}
          <Rect width="390" height="844" fill={`url(#${id('woodGlow')})`} />
          {[[60, 160, 34], [320, 120, 22], [300, 520, 40], [80, 600, 26], [200, 90, 18], [340, 700, 30]].map(([x, y, r], i) => (
            <Circle key={i} cx={x} cy={y} r={r} fill="#FFE2B3" opacity="0.12" />
          ))}
        </>
      ) : null}
      {theme === 'night' ? (
        <>
          <Rect width="390" height="844" fill={`url(#${id('night')})`} />
          <Rect width="390" height="844" fill={`url(#${id('nightGlow')})`} />
          {Array.from({ length: 70 }, (_, i) => (
            <Circle key={i} cx={(i * 53) % 390} cy={(i * 97) % 844} r={(i % 3) * 0.5 + 0.6} fill="#FFFFFF" opacity={0.35 + (i % 4) * 0.12} />
          ))}
        </>
      ) : null}
      {theme === 'dots' ? <Rect width="390" height="844" fill={`url(#${id('dots')})`} /> : null}
      {theme === 'gingham' ? <Rect width="390" height="844" fill={`url(#${id('gingham')})`} /> : null}
      {theme === 'stripes' ? <Rect width="390" height="844" fill={`url(#${id('stripes')})`} /> : null}
      {theme === 'paper' ? <Rect width="390" height="844" fill={`url(#${id('paperGlow')})`} /> : null}
      {theme === 'blush' ? <Rect width="390" height="844" fill={`url(#${id('blushGlow')})`} /> : null}
    </Svg>
  );
}

/** Pegatinas sueltas (provisionales con emoji, en lugar de ilustraciones). */
const STICKERS: Record<Theme, [string, number, number, number][]> = {
  wood: [['🌸', 6, 8, -12], ['💋', 8, 80, -8], ['🦋', 82, 84, 10], ['❤️', 86, 72, 8], ['🌼', 4, 62, 0]],
  night: [['🌙', 8, 10, -10], ['⭐', 88, 14, 12], ['🪐', 84, 64, 0], ['✨', 6, 72, 0]],
  dots: [['🎀', 82, 10, 14], ['🎂', 8, 12, -8], ['🍬', 6, 82, -14], ['💝', 86, 84, 10]],
  gingham: [['🍒', 84, 86, 8], ['🌼', 6, 70, 0], ['🦋', 86, 54, 12], ['🎀', 8, 88, -10], ['❤️', 10, 12, -8]],
  paper: [['🌷', 6, 10, -10], ['💌', 86, 12, 10], ['🍂', 8, 84, 0], ['🌼', 86, 86, 0]],
  stripes: [['🦋', 10, 14, -10], ['🌸', 86, 10, 8], ['🎀', 84, 82, 10], ['💐', 6, 84, -6]],
  blush: [['🌸', 8, 10, -8], ['🦋', 86, 16, 10], ['❤️', 84, 84, 8], ['🌼', 8, 86, 0]],
};

function Stickers({ theme }: { theme: Theme }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {STICKERS[theme].map(([e, x, y, rot], i) => (
        <Text key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, fontSize: 30, transform: [{ rotate: `${rot}deg` }], opacity: 0.95 }}>
          {e}
        </Text>
      ))}
    </View>
  );
}

/** Escena: fondo, pegatinas, cabecera «DE → PARA», título, contenido, instrucción y firma. */
function Scene({
  theme,
  from,
  to,
  title,
  hint,
  song,
  children,
}: {
  theme: Theme;
  from: string;
  to: string;
  title?: string;
  hint?: string | null;
  song?: string;
  children: ReactNode;
}) {
  const { t, fmt } = useT();
  const dark = DARK.includes(theme);
  const fg = dark ? CREAM : INK;
  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: dark ? '#20140E' : '#FFF8EF' }}>
      <Backdrop theme={theme} />
      <Stickers theme={theme} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, paddingTop: 76, paddingBottom: 96, gap: 18 }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 11, letterSpacing: 2.4, color: fg, opacity: 0.75 }}>
            {from.toUpperCase()} → {to.toUpperCase()}
          </Text>
          {title ? <Text style={{ fontFamily: fonts.titleItalic, fontSize: 32, lineHeight: 38, color: fg, textAlign: 'center' }}>{title}</Text> : null}
          {song ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, backgroundColor: dark ? 'rgba(255,248,239,0.14)' : 'rgba(255,255,255,0.75)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
              <Text style={{ fontSize: 12, color: fg }}>♪</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: fg }}>{fmt(t.giftFlow.album.listen, { song })}</Text>
            </View>
          ) : null}
        </View>
        {children}
      </ScrollView>
      {hint ? (
        <View pointerEvents="none" style={{ position: 'absolute', bottom: 54, left: 0, right: 0, alignItems: 'center' }}>
          <View style={{ backgroundColor: dark ? 'rgba(255,248,239,0.16)' : 'rgba(255,255,255,0.85)', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 7 }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, letterSpacing: 2, color: fg }}>{hint.toUpperCase()}</Text>
          </View>
        </View>
      ) : null}
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 16, left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(42,15,31,0.72)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ fontSize: 10, color: '#F48FB1' }}>♥</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 11, color: CREAM }}>{t.giftFlow.madeWith}</Text>
        </View>
      </View>
    </View>
  );
}

/** Polaroid con cinta, para fotos y frases. */
function Polaroid({ m, rotate = -2, width = 250, tape = true }: { m: GiftMoment; rotate?: number; width?: number; tape?: boolean }) {
  return (
    <View style={{ width, backgroundColor: '#FFFFFF', padding: 10, paddingBottom: 14, transform: [{ rotate: `${rotate}deg` }], shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 }}>
      {tape ? <View style={{ position: 'absolute', top: -10, alignSelf: 'center', width: 70, height: 20, backgroundColor: 'rgba(247, 214, 168, 0.75)', transform: [{ rotate: '-4deg' }] }} /> : null}
      {m.photo ? (
        <Image source={{ uri: m.photo }} style={{ width: '100%', aspectRatio: 1, backgroundColor: '#EEE' }} contentFit="cover" />
      ) : (
        <View style={{ width: '100%', aspectRatio: 1.25, backgroundColor: '#FBEFF2', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 34 }}>💗</Text>
        </View>
      )}
      {m.text ? <Text style={{ fontFamily: fonts.hand, fontSize: 22, lineHeight: 25, color: HAND, marginTop: 8, textAlign: 'center' }}>{m.text}</Text> : null}
    </View>
  );
}

/** Pie de nota en papel, con letra a mano. */
function Note({ children, tone = '#FFFCF5', rotate = -1.5, label }: { children: ReactNode; tone?: string; rotate?: number; label?: string }) {
  return (
    <View style={{ width: '100%', maxWidth: 330, backgroundColor: tone, padding: 22, transform: [{ rotate: `${rotate}deg` }], shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3 }}>
      <View style={{ position: 'absolute', top: -9, alignSelf: 'center', width: 64, height: 18, backgroundColor: 'rgba(217, 204, 242, 0.85)', transform: [{ rotate: '3deg' }] }} />
      {label ? <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, color: '#8A7480', marginBottom: 6 }}>{label}</Text> : null}
      {children}
    </View>
  );
}

const Hand = ({ children, size = 24, center }: { children: ReactNode; size?: number; center?: boolean }) => (
  <Text style={{ fontFamily: fonts.hand, fontSize: size, lineHeight: size * 1.2, color: HAND, textAlign: center ? 'center' : 'left' }}>{children}</Text>
);

/** Botón en píldora blanca, como «Pull another» en Ethos. */
function Pill({ label, onPress, dark }: { label: string; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ backgroundColor: dark ? 'rgba(255,248,239,0.92)' : '#FFFFFF', borderRadius: 999, paddingHorizontal: 20, paddingVertical: 11, opacity: pressed ? 0.85 : 1, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 })}>
      <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 14, color: INK }}>{label}</Text>
    </Pressable>
  );
}

export function GiftView({
  data,
  from,
  to,
  redeemed = [],
  onRedeem,
}: {
  data: GiftData;
  from: string;
  to: string;
  redeemed?: number[];
  /** Solo quien recibe los vales puede canjearlos. */
  onRedeem?: (index: number) => void;
}) {
  const common = { from, to, song: data.song };
  switch (data.template) {
    case 'carta':
      return <Letter data={data} {...common} />;
    case 'constelaciones':
      return <Constellations data={data} {...common} />;
    case 'globos':
      return <Balloons data={data} {...common} />;
    case 'tarro':
      return <Jar data={data} {...common} />;
    case 'galleta':
      return <Cookie data={data} {...common} />;
    case 'album':
      return <Album data={data} {...common} />;
    case 'tarta':
      return <Cake data={data} {...common} />;
    case 'rasca':
      return <Scratch data={data} {...common} />;
    case 'mapa':
      return <OurMap data={data} {...common} />;
    case 'vales':
      return <Coupons data={data} {...common} redeemed={redeemed} onRedeem={onRedeem} />;
  }
}

type Common = { from: string; to: string; song?: string };

/* ─────────────── Carta con sello de lacre (madera, luz de vela) ─────────────── */
function Letter({ data, from, to, song }: { data: Extract<GiftData, { template: 'carta' }> } & Common) {
  const { t, fmt, locale } = useT();
  const [opened, setOpened] = useState(false);
  const flap = useSharedValue(0);
  const flapStyle = useAnimatedStyle(() => ({ transform: [{ perspective: 600 }, { rotateX: `${flap.value * 180}deg` }] }));
  const breakSeal = () => {
    flap.set(withTiming(1, { duration: 500 }));
    setTimeout(() => setOpened(true), 600);
  };
  const date = new Date().toLocaleDateString(locale === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();

  return (
    <Scene theme="wood" from={from} to={to} title={t.giftFlow.letterHeading} song={song} hint={opened ? null : t.giftFlow.sello.hold}>
      {opened ? (
        <Animated.View entering={FadeInDown.duration(700)} style={{ width: '100%', maxWidth: 340, backgroundColor: '#FBF5EA', padding: 26, transform: [{ rotate: '-1deg' }], shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 6 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.6, color: '#9A8577', textAlign: 'right', marginBottom: 12 }}>{date}</Text>
          {data.to ? <Hand size={32}>{fmt(t.giftFlow.dear, { name: data.to })}</Hand> : null}
          <View style={{ height: 10 }} />
          <Hand size={25}>{data.body}</Hand>
          <View style={{ height: 14 }} />
          <View style={{ alignItems: 'flex-end' }}>
            <Hand size={26}>— {from}</Hand>
          </View>
        </Animated.View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.giftFlow.sello.hold}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={breakSeal}
          delayLongPress={600}
          onLongPress={breakSeal}
          style={{ width: 310, height: 210, transform: [{ rotate: '-3deg' }] }}>
          {/* Sobre */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#EBDDC6', borderRadius: 6, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 10 }, elevation: 6 }} />
          <Svg width={310} height={210} style={{ position: 'absolute' }}>
            <Path d="M0 210 L155 110 L310 210" stroke="#CDBB9E" strokeWidth={1.5} fill="none" />
          </Svg>
          <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: 310, height: 120, transformOrigin: 'top' }, flapStyle]}>
            <Svg width={310} height={120}>
              <Path d="M0 0 L310 0 L155 112 Z" fill="#E2D1B5" />
            </Svg>
          </Animated.View>
          {/* Cordel */}
          <View style={{ position: 'absolute', top: 104, left: 0, right: 0, height: 2, backgroundColor: '#B89A73' }} />
          {/* Sello */}
          <View style={{ position: 'absolute', top: 76, left: 125, width: 60, height: 60, borderRadius: 30, backgroundColor: '#A3202E', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 4 }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: '#7C1420', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.titleItalic, fontSize: 24, color: '#F5D6C8' }}>{from.slice(0, 1).toUpperCase()}</Text>
            </View>
          </View>
          {/* Sello postal */}
          <View style={{ position: 'absolute', top: 16, right: 18, width: 38, height: 46, backgroundColor: '#F7D9E1', borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 18 }}>💗</Text>
          </View>
          <Text style={{ position: 'absolute', left: 22, bottom: 18, fontFamily: fonts.hand, fontSize: 24, color: '#6B5340' }}>{fmt(t.giftFlow.forName, { name: data.to || to })}</Text>
        </Pressable>
      )}
    </Scene>
  );
}

/* ─────────────── Constelaciones (cielo de noche) ─────────────── */
const STAR_SPOTS = [
  [18, 20], [70, 14], [46, 34], [82, 40], [22, 52], [60, 58], [14, 76], [42, 72], [78, 74], [52, 88], [86, 90], [28, 90],
];
function Constellations({ data, from, to, song }: { data: Extract<GiftData, { template: 'constelaciones' }> } & Common) {
  const { t, fmt } = useT();
  const [stage, setStage] = useState<'card' | 'sky'>('card');
  const [found, setFound] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const all = found.length === data.stars.length;

  if (stage === 'card')
    return (
      <Scene theme="night" from={from} to={to} title={fmt(t.giftFlow.forName, { name: to })} song={song} hint={t.giftFlow.constelaciones.tap}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.giftFlow.constelaciones.tap} onPress={() => setStage('sky')}>
          <View style={{ width: 230, height: 300, borderRadius: 10, backgroundColor: '#141238', borderWidth: 1.5, borderColor: '#C9A86A', padding: 10, shadowColor: '#C9A86A', shadowOpacity: 0.35, shadowRadius: 20, elevation: 8 }}>
            <View style={{ flex: 1, borderWidth: 1, borderColor: 'rgba(201,168,106,0.55)', borderRadius: 6, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <Svg width={150} height={150} viewBox="0 0 150 150">
                <Circle cx="75" cy="75" r="70" stroke="#C9A86A" strokeOpacity="0.6" strokeWidth="1" fill="none" />
                <Path d="M75 120 L40 80 Q35 50 58 45 Q70 44 75 58 Q80 44 92 45 Q115 50 110 80 Z" stroke="#E9D3A0" strokeWidth="1" fill="none" />
                {[[75, 120], [40, 80], [58, 45], [75, 58], [92, 45], [110, 80]].map(([x, y], i) => (
                  <Circle key={i} cx={x} cy={y} r="3" fill="#FFE7B0" />
                ))}
              </Svg>
              <Text style={{ fontFamily: fonts.titleItalic, fontSize: 22, color: '#F1E2BF', textAlign: 'center' }}>{data.title || fmt(t.giftFlow.constelaciones.sky, { name: to })}</Text>
              <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, color: '#C9A86A' }}>{fmt(t.giftFlow.constelaciones.count, { n: data.stars.length }).toUpperCase()}</Text>
            </View>
          </View>
        </Pressable>
      </Scene>
    );

  return (
    <Scene theme="night" from={from} to={to} song={song} hint={all ? null : fmt(t.giftFlow.constelaciones.found, { n: found.length, total: data.stars.length })}>
      <View style={{ width: '100%', height: 440 }}>
        {data.stars.map((_, i) => {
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
              style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, marginLeft: -24, marginTop: -24, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ position: 'absolute', width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFD98C', opacity: on ? 0.32 : 0.16 }} />
              <View style={{ width: on ? 12 : 9, height: on ? 12 : 9, borderRadius: 6, backgroundColor: on ? '#FFF1C9' : '#FFE3A1', shadowColor: '#FFD98C', shadowOpacity: 1, shadowRadius: 10, elevation: 6 }} />
            </Pressable>
          );
        })}
        {active !== null ? (
          <Animated.View key={active} entering={ZoomIn.springify().damping(14)} style={{ position: 'absolute', top: 60, left: 0, right: 0, alignItems: 'center' }}>
            <Pressable accessibilityRole="button" onPress={() => setActive(null)}>
              <Polaroid m={data.stars[active]} rotate={active % 2 ? 3 : -3} width={230} />
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
      {all && active === null && data.ending ? (
        <Animated.Text entering={FadeIn.duration(900)} style={{ fontFamily: fonts.titleItalic, fontSize: 26, lineHeight: 32, color: '#F7E7C4', textAlign: 'center', paddingHorizontal: 10 }}>
          {data.ending}
        </Animated.Text>
      ) : null}
    </Scene>
  );
}

/* ─────────────── Globos (caja de regalo y globos con brillo) ─────────────── */
const BALLOON_TONES = ['#7FB2E8', '#B49AE0', '#86C79B', '#E8C35B', '#E58E6B', '#E99ABB', '#E9E4DC', '#C2456A'];
function Balloon({ tone, size = 74 }: { tone: string; size?: number }) {
  const id = `b${tone.slice(1)}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={size} height={size * 1.7} viewBox="0 0 74 126">
      <Defs>
        <RadialGradient id={id} cx="0.35" cy="0.3" r="0.75">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" />
          <Stop offset="0.25" stopColor={tone} stopOpacity="1" />
          <Stop offset="1" stopColor={tone} stopOpacity="1" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="37" cy="40" rx="32" ry="38" fill={`url(#${id})`} />
      <Path d="M33 77 L41 77 L37 83 Z" fill={tone} />
      <Path d="M37 83 Q30 98 38 110 Q44 118 36 126" stroke="#B8A9A0" strokeWidth="1.2" fill="none" />
    </Svg>
  );
}
function Balloons({ data, from, to, song }: { data: Extract<GiftData, { template: 'globos' }> } & Common) {
  const { t, fmt } = useT();
  const [stage, setStage] = useState<'box' | 'room'>('box');
  const [popped, setPopped] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const left = data.balloons.length - popped.length;

  if (stage === 'box')
    return (
      <Scene theme="dots" from={from} to={to} song={song} hint={t.giftFlow.globos.open}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.giftFlow.globos.open} onPress={() => setStage('room')} style={{ alignItems: 'center', gap: 22 }}>
          <View style={{ width: 200, height: 170 }}>
            <View style={{ position: 'absolute', top: 34, left: 10, right: 10, bottom: 0, backgroundColor: '#F4E7CF', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 4 }} />
            <View style={{ position: 'absolute', top: 16, left: 0, right: 0, height: 36, backgroundColor: '#EBD9B8' }} />
            <View style={{ position: 'absolute', top: 16, bottom: 0, left: 86, width: 28, backgroundColor: '#5DA7E3' }} />
            <Text style={{ position: 'absolute', top: -14, left: 74, fontSize: 44 }}>🎀</Text>
          </View>
          <Text style={{ fontFamily: fonts.titleItalic, fontSize: 36, color: '#C2456A' }}>{fmt(t.giftFlow.forName, { name: to })}</Text>
        </Pressable>
      </Scene>
    );

  return (
    <Scene theme="blush" from={from} to={to} title={data.title} song={song} hint={left ? (popped.length ? fmt(t.giftFlow.globos.left, { n: left }) : t.giftFlow.globos.pop) : null}>
      <Svg width={300} height={40} viewBox="0 0 300 40">
        <Path d="M0 4 Q150 22 300 4" stroke="#C9B7A8" strokeWidth="1" fill="none" />
        {Array.from({ length: 9 }, (_, i) => (
          <Path key={i} d={`M${12 + i * 32} ${6 + Math.sin((i / 8) * Math.PI) * 9} l22 0 l-11 22 z`} fill={BALLOON_TONES[i % BALLOON_TONES.length]} />
        ))}
      </Svg>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, maxWidth: 340 }}>
        {data.balloons.map((_, i) => {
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
              style={{ width: 78, height: 132, alignItems: 'center', justifyContent: 'center', marginTop: (i % 2) * 18 }}>
              {isPopped ? <Text style={{ fontSize: 26, opacity: 0.6 }}>✨</Text> : <Balloon tone={BALLOON_TONES[i % BALLOON_TONES.length]} />}
            </Pressable>
          );
        })}
      </View>
      {last !== null ? (
        <Animated.View key={last} entering={ZoomIn.springify().damping(14)}>
          <Polaroid m={data.balloons[last]} rotate={last % 2 ? 2.5 : -2.5} width={230} />
        </Animated.View>
      ) : null}
    </Scene>
  );
}

/* ─────────────── Tarro de razones (vichy rosa) ─────────────── */
const NOTE_TONES = ['#F7C9D4', '#D9CCF2', '#FBE3B4', '#C9E6D3', '#CFE2F4'];
function Jar({ data, from, to, song }: { data: Extract<GiftData, { template: 'tarro' }> } & Common) {
  const { t, fmt } = useT();
  const [order] = useState(() => data.reasons.map((_, i) => i).sort(() => Math.random() - 0.5));
  const cloth = `cloth${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState(false);
  const left = data.reasons.length - shown;
  const current = shown > 0 ? data.reasons[order[shown - 1]] : null;
  const pull = () => {
    if (left <= 0) return;
    setShown(shown + 1);
    setOpen(true);
  };

  return (
    <Scene theme="gingham" from={from} to={to} title={data.title} song={song} hint={open ? t.giftFlow.tarro.fold : shown ? null : t.giftFlow.tarro.tapJar}>
      {open && current ? (
        <Animated.View key={shown} entering={ZoomIn.springify().damping(14)} style={{ width: '100%', alignItems: 'center' }}>
          <Pressable accessibilityRole="button" onPress={() => setOpen(false)} style={{ width: '100%', alignItems: 'center' }}>
            <Note tone="#F4EFFA" label={`#${shown}`}>
              <Hand size={26} center>
                {current}
              </Hand>
            </Note>
          </Pressable>
        </Animated.View>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel={t.giftFlow.tarro.tapJar} onPress={pull} style={{ alignItems: 'center' }}>
          <Svg width={210} height={260} viewBox="0 0 210 260">
            <Defs>
              <Pattern id={cloth} patternUnits="userSpaceOnUse" width="14" height="14">
                <Rect width="14" height="14" fill="#FFFFFF" />
                <Rect width="7" height="14" fill="#F08FAA" opacity="0.6" />
                <Rect width="14" height="7" fill="#F08FAA" opacity="0.6" />
              </Pattern>
            </Defs>
            <Rect x="28" y="58" width="154" height="192" rx="34" fill="#FFFFFF" fillOpacity="0.45" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="2" />
            {Array.from({ length: Math.min(left, 18) }, (_, i) => (
              <Rect
                key={i}
                x={44 + (i % 4) * 32}
                y={214 - Math.floor(i / 4) * 22}
                width="28"
                height="18"
                rx="3"
                fill={NOTE_TONES[i % NOTE_TONES.length]}
                transform={`rotate(${((i * 37) % 30) - 15} ${58 + (i % 4) * 32} ${223 - Math.floor(i / 4) * 22})`}
              />
            ))}
            <Rect x="40" y="70" width="10" height="140" rx="5" fill="#FFFFFF" fillOpacity="0.7" />
            <Path d="M22 52 Q105 30 188 52 L196 74 Q105 58 14 74 Z" fill={`url(#${cloth})`} />
            <Rect x="34" y="56" width="142" height="10" rx="4" fill="#D9B98F" />
          </Svg>
          <View style={{ position: 'absolute', right: -6, top: 96, backgroundColor: '#FFFDF7', paddingHorizontal: 10, paddingVertical: 6, transform: [{ rotate: '10deg' }], shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4, elevation: 2 }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 8, letterSpacing: 1.5, color: '#8A7480' }}>{t.giftFlow.tarro.forLabel}</Text>
            <Text style={{ fontFamily: fonts.titleItalic, fontSize: 18, color: INK }}>{to}</Text>
          </View>
        </Pressable>
      )}
      {shown > 0 && !open ? (
        left > 0 ? (
          <View style={{ alignItems: 'center', gap: 8 }}>
            <Pill label={t.giftFlow.tarro.again} onPress={pull} />
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, letterSpacing: 2, color: '#8A6A78' }}>{fmt(t.giftFlow.tarro.left, { n: left }).toUpperCase()}</Text>
          </View>
        ) : (
          <Text style={{ fontFamily: fonts.titleItalic, fontSize: 20, color: INK, textAlign: 'center' }}>{t.giftFlow.tarro.empty}</Text>
        )
      ) : null}
    </Scene>
  );
}

/* ─────────────── Galleta de la fortuna (papel) ─────────────── */
function Cookie({ data, from, to, song }: { data: Extract<GiftData, { template: 'galleta' }> } & Common) {
  const { t, fmt } = useT();
  const [taps, setTaps] = useState(0);
  const cracked = taps >= 3;
  const shake = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.value}deg` }] }));
  const half = (side: 'l' | 'r') => (
    <View style={{ transform: [{ rotate: cracked ? (side === 'l' ? '-22deg' : '22deg') : '0deg' }, { translateX: cracked ? (side === 'l' ? -14 : 14) : 0 }] }}>
      <Svg width={120} height={110} viewBox="0 0 120 110">
        <Defs>
          <LinearGradient id={`ck${side}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F6CD7E" />
            <Stop offset="1" stopColor="#D99A45" />
          </LinearGradient>
        </Defs>
        <Path d={side === 'l' ? 'M118 30 Q60 -10 12 40 Q-4 70 30 96 Q70 112 118 84 Z' : 'M2 30 Q60 -10 108 40 Q124 70 90 96 Q50 112 2 84 Z'} fill={`url(#ck${side})`} />
      </Svg>
    </View>
  );
  return (
    <Scene theme="paper" from={from} to={to} title={t.giftFlow.galleta.heading} song={song} hint={cracked ? null : taps ? fmt(t.giftFlow.galleta.taps, { n: 3 - taps }) : t.giftFlow.galleta.tap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.giftFlow.galleta.tap}
        disabled={cracked}
        onPress={() => {
          shake.set(withSequence(withTiming(taps % 2 ? -7 : 7, { duration: 70 }), withSpring(0)));
          setTaps(taps + 1);
        }}>
        <Animated.View style={[{ flexDirection: 'row', gap: cracked ? 26 : 0, paddingVertical: 20 }, style]}>
          {half('l')}
          {half('r')}
        </Animated.View>
      </Pressable>
      {cracked ? (
        <Animated.View entering={ZoomIn.springify().damping(12)} style={{ backgroundColor: '#FFFFFF', paddingVertical: 14, paddingHorizontal: 20, transform: [{ rotate: '-2deg' }], shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, elevation: 3, maxWidth: 330 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 14, lineHeight: 21, color: '#6B2A3E', textAlign: 'center' }}>{data.message}</Text>
        </Animated.View>
      ) : null}
    </Scene>
  );
}

/* ─────────────── Álbum (scrapbook) ─────────────── */
function Album({ data, from, to }: { data: Extract<GiftData, { template: 'album' }> } & Common) {
  const { t, fmt } = useT();
  const [page, setPage] = useState(-1);
  if (page < 0)
    return (
      <Scene theme="stripes" from={from} to={to} song={data.song} hint={t.giftFlow.album.open}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.giftFlow.album.open} onPress={() => setPage(0)}>
          <View style={{ width: 230, height: 300, backgroundColor: '#E9A3B5', borderRadius: 8, transform: [{ rotate: '-3deg' }], shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 6, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ position: 'absolute', right: 26, top: 0, bottom: 0, width: 16, backgroundColor: '#C2456A' }} />
            <View style={{ backgroundColor: '#FFFDF8', paddingHorizontal: 18, paddingVertical: 14, alignItems: 'center', gap: 4 }}>
              <Text style={{ fontFamily: fonts.mono, fontSize: 9, letterSpacing: 2, color: '#8A6A78' }}>{t.giftFlow.album.label}</Text>
              <Text style={{ fontFamily: fonts.titleItalic, fontSize: 24, color: INK, textAlign: 'center' }}>{data.title || fmt(t.giftFlow.forName, { name: to })}</Text>
            </View>
          </View>
        </Pressable>
      </Scene>
    );
  const p = data.pages[page];
  return (
    <Scene theme="stripes" from={from} to={to} title={data.title} song={data.song} hint={`${fmt(t.giftFlow.album.page, { n: page + 1 })} / ${data.pages.length}`}>
      <Animated.View key={page} entering={FadeIn.duration(400)} style={{ alignItems: 'center', gap: 16, width: '100%' }}>
        <Polaroid m={{ photo: p.photo, text: '' }} rotate={page % 2 ? 2 : -2} width={260} />
        {p.caption ? (
          <Note tone="#EFE1CC" rotate={page % 2 ? -1.5 : 1.5}>
            <Hand size={26} center>
              {p.caption}
            </Hand>
          </Note>
        ) : null}
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {page > 0 ? <Pill label="←" onPress={() => setPage(page - 1)} /> : null}
        {page < data.pages.length - 1 ? <Pill label={`${t.giftFlow.album.next}  →`} onPress={() => setPage(page + 1)} /> : null}
      </View>
    </Scene>
  );
}

/* ─────────────── Tarta para apagar las velas ─────────────── */
function Cake({ data, from, to, song }: { data: Extract<GiftData, { template: 'tarta' }> } & Common) {
  const { t } = useT();
  const [out, setOut] = useState<number[]>([]);
  const done = out.length >= data.candles;
  return (
    <Scene theme="dots" from={from} to={to} title={data.occasion} song={song} hint={done ? null : t.giftFlow.tarta.blow}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: -4, zIndex: 1 }}>
          {Array.from({ length: data.candles }, (_, i) => {
            const lit = !out.includes(i);
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${t.giftFlow.tarta.candles} ${i + 1}`} onPress={() => lit && setOut([...out, i])} style={{ alignItems: 'center', width: 22 }}>
                {lit ? (
                  <View style={{ alignItems: 'center' }}>
                    <View style={{ position: 'absolute', top: -6, width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFD98C', opacity: 0.35 }} />
                    <View style={{ width: 10, height: 16, borderRadius: 8, backgroundColor: '#FFB547', marginBottom: 2 }} />
                  </View>
                ) : (
                  <Text style={{ fontSize: 12, color: '#B8A9A0', marginBottom: 4 }}>~</Text>
                )}
                <View style={{ width: 9, height: 38, borderRadius: 3, backgroundColor: i % 2 ? '#D9CCF2' : '#F7C9D4' }} />
              </Pressable>
            );
          })}
        </View>
        <View style={{ width: 220, height: 70, borderRadius: 14, backgroundColor: '#FBE3E9', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 2, overflow: 'hidden' }}>
          <Svg width={220} height={30} style={{ position: 'absolute', top: 0 }}>
            <Path d="M0 0 H220 V10 Q205 26 190 10 Q175 24 160 10 Q145 28 130 10 Q115 24 100 10 Q85 26 70 10 Q55 24 40 10 Q25 26 10 10 Q5 16 0 10 Z" fill="#FFFFFF" />
          </Svg>
        </View>
        <View style={{ width: 280, height: 84, marginTop: -6, borderRadius: 16, backgroundColor: '#F6D9A8', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 2, overflow: 'hidden' }}>
          <Svg width={280} height={30} style={{ position: 'absolute', top: 0 }}>
            <Path d="M0 0 H280 V10 Q262 28 244 10 Q226 26 208 10 Q190 28 172 10 Q154 26 136 10 Q118 28 100 10 Q82 26 64 10 Q46 28 28 10 Q14 22 0 10 Z" fill="#F7C9D4" />
          </Svg>
        </View>
        <View style={{ width: 330, height: 14, marginTop: -4, borderRadius: 7, backgroundColor: '#E8DCCF' }} />
      </View>
      {done ? (
        <Animated.View entering={FadeInDown.duration(600)} style={{ alignItems: 'center', gap: 10, width: '100%' }}>
          <Text style={{ fontFamily: fonts.titleItalic, fontSize: 30, color: '#C2456A' }}>{t.giftFlow.tarta.allOut}</Text>
          <Note>
            <Hand size={25} center>
              {data.message}
            </Hand>
          </Note>
        </Animated.View>
      ) : null}
    </Scene>
  );
}

/* ─────────────── Rasca y gana ─────────────── */
const COLS = 8;
const ROWS = 5;
function Scratch({ data, from, to, song }: { data: Extract<GiftData, { template: 'rasca' }> } & Common) {
  const { t } = useT();
  const [cleared, setCleared] = useState<Set<number>>(() => new Set());
  const size = useRef({ w: 320, h: 200 });
  const revealed = cleared.size >= COLS * ROWS * 0.55;
  const scratch = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;
    const c = Math.floor((locationX / size.current.w) * COLS);
    const r = Math.floor((locationY / size.current.h) * ROWS);
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS || cleared.has(r * COLS + c)) return;
    const next = new Set(cleared);
    for (const [dc, dr] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cc = c + dc;
      const rr = r + dr;
      if (cc >= 0 && rr >= 0 && cc < COLS && rr < ROWS) next.add(rr * COLS + cc);
    }
    setCleared(next);
  };
  return (
    <Scene theme="paper" from={from} to={to} title={t.giftFlow.rasca.heading} song={song} hint={revealed ? null : t.giftFlow.rasca.scratch}>
      <View style={{ width: '100%', maxWidth: 340, backgroundColor: '#FFFDF8', padding: 14, transform: [{ rotate: '-1.5deg' }], shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 12, elevation: 4 }}>
        <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, color: '#8A6A78', textAlign: 'center', marginBottom: 10 }}>{t.giftFlow.rasca.ticket}</Text>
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
          style={{ aspectRatio: 1.7, borderRadius: 10, overflow: 'hidden', backgroundColor: '#FBE3E9', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, color: '#8A6A78' }}>{t.giftFlow.rasca.won.toUpperCase()}</Text>
          <Text style={{ fontFamily: fonts.titleItalic, fontSize: 28, lineHeight: 33, color: '#B0245A', textAlign: 'center' }}>{data.prize}</Text>
          {!revealed ? (
            <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row', flexWrap: 'wrap' }}>
              {Array.from({ length: COLS * ROWS }, (_, i) => (
                <View key={i} style={{ width: `${100 / COLS}%`, height: `${100 / ROWS}%`, backgroundColor: cleared.has(i) ? 'transparent' : (i + Math.floor(i / COLS)) % 2 ? '#C9C3CC' : '#D6D0D8' }} />
              ))}
            </View>
          ) : null}
        </View>
      </View>
      {revealed && data.message ? (
        <Animated.View entering={FadeInDown} style={{ width: '100%', alignItems: 'center' }}>
          <Note>
            <Hand size={24} center>
              {data.message}
            </Hand>
          </Note>
        </Animated.View>
      ) : null}
    </Scene>
  );
}

/* ─────────────── Nuestro mapa ─────────────── */
function OurMap({ data, from, to, song }: { data: Extract<GiftData, { template: 'mapa' }> } & Common) {
  const [active, setActive] = useState(0);
  const spots = [[20, 22], [64, 16], [42, 46], [80, 44], [24, 72], [60, 78], [86, 82], [10, 48]];
  return (
    <Scene theme="paper" from={from} to={to} title={data.title} song={song} hint={null}>
      <View style={{ width: '100%', maxWidth: 340, aspectRatio: 1, backgroundColor: '#EFE4D1', padding: 10, transform: [{ rotate: '1deg' }], shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 12, elevation: 4 }}>
        <View style={{ flex: 1, backgroundColor: '#E4EEF2', overflow: 'hidden' }}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute' }}>
            <Path d="M-5 30 Q20 10 45 28 Q60 40 52 70 Q40 95 -5 90 Z" fill="#E9E1C9" />
            <Path d="M60 -5 Q90 10 105 30 L105 105 L70 105 Q55 80 75 55 Q90 35 60 -5 Z" fill="#E3D9BE" />
            <G>
              {data.places.slice(1).map((_, i) => {
                const [x1, y1] = spots[i % spots.length];
                const [x2, y2] = spots[(i + 1) % spots.length];
                return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#B0245A" strokeWidth="0.6" strokeDasharray="2 2" />;
              })}
            </G>
          </Svg>
          {data.places.map((p, i) => {
            const [x, y] = spots[i % spots.length];
            const on = i === active;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={p.name}
                onPress={() => setActive(i)}
                style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, marginLeft: -16, marginTop: -16, width: 32, height: 32, borderRadius: 16, backgroundColor: on ? '#B0245A' : '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 }}>
                <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: on ? '#FFFFFF' : INK }}>{i + 1}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Animated.View key={active} entering={FadeIn} style={{ width: '100%', alignItems: 'center' }}>
        <Note label={`${active + 1}`}>
          <Text style={{ fontFamily: fonts.titleItalic, fontSize: 24, color: INK }}>{data.places[active]?.name}</Text>
          {data.places[active]?.note ? <Hand size={22}>{data.places[active].note}</Hand> : null}
        </Note>
      </Animated.View>
    </Scene>
  );
}

/* ─────────────── Vales de amor ─────────────── */
function Coupons({
  data,
  from,
  to,
  song,
  redeemed,
  onRedeem,
}: { data: Extract<GiftData, { template: 'vales' }>; redeemed: number[]; onRedeem?: (i: number) => void } & Common) {
  const { t } = useT();
  const tones = ['#FFFDF8', '#FBEFF2', '#F4EFFA', '#EEF5F0'];
  return (
    <Scene theme="gingham" from={from} to={to} title={data.title} song={song} hint={null}>
      {data.coupons.map((c, i) => {
        const used = redeemed.includes(i);
        return (
          <View
            key={i}
            style={{ width: '100%', maxWidth: 340, flexDirection: 'row', backgroundColor: tones[i % tones.length], transform: [{ rotate: `${i % 2 ? 1 : -1}deg` }], opacity: used ? 0.6 : 1, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}>
            <View style={{ flex: 1, padding: 16, gap: 4 }}>
              <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, color: '#8A6A78' }}>
                {t.giftFlow.vales.number} {String(i + 1).padStart(2, '0')}
              </Text>
              <Text style={{ fontFamily: fonts.titleItalic, fontSize: 22, lineHeight: 27, color: INK }}>{c}</Text>
            </View>
            <View style={{ width: 0, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: '#D9C2CB', marginVertical: 8 }} />
            <View style={{ width: 100, alignItems: 'center', justifyContent: 'center', padding: 8 }}>
              {used ? (
                <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.5, color: '#8A6A78' }}>{t.giftFlow.vales.redeemed.toUpperCase()}</Text>
              ) : onRedeem ? (
                <Pressable accessibilityRole="button" onPress={() => onRedeem(i)} style={{ backgroundColor: '#B0245A', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
                  <Text style={{ fontFamily: fonts.bodyExtra, color: '#FFF6F0', fontSize: 13 }}>{t.giftFlow.vales.redeem}</Text>
                </Pressable>
              ) : (
                <Text style={{ fontSize: 24 }}>💗</Text>
              )}
            </View>
          </View>
        );
      })}
    </Scene>
  );
}

/* ─────────────── Miniaturas para la galería de plantillas ─────────────── */
const THUMB: Record<GiftData['template'], { theme: Theme; object: string }> = {
  carta: { theme: 'wood', object: '✉️' },
  constelaciones: { theme: 'night', object: '✨' },
  globos: { theme: 'dots', object: '🎈' },
  tarro: { theme: 'gingham', object: '🫙' },
  galleta: { theme: 'paper', object: '🥠' },
  album: { theme: 'stripes', object: '📖' },
  tarta: { theme: 'dots', object: '🎂' },
  rasca: { theme: 'paper', object: '🎟️' },
  mapa: { theme: 'paper', object: '🗺️' },
  vales: { theme: 'gingham', object: '💌' },
};

/** Miniatura de la escena de una plantilla, como las tarjetas de la galería de Ethos. */
export function TemplateThumb({ template, label }: { template: GiftData['template']; label?: string }) {
  const { theme, object } = THUMB[template];
  const dark = DARK.includes(theme);
  return (
    <View style={{ aspectRatio: 0.78, borderRadius: 18, overflow: 'hidden', backgroundColor: dark ? '#20140E' : '#FFF8EF' }}>
      <Backdrop theme={theme} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 54 }}>{object}</Text>
      </View>
      {label ? (
        <View style={{ position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(42,15,31,0.78)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, color: CREAM }}>{label.toUpperCase()}</Text>
        </View>
      ) : null}
    </View>
  );
}
