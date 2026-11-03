import * as Haptics from 'expo-haptics';
import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isValidDayKey, type DayKey } from '@/game/dates';
import { accentShadow, BLOCK_MUTED, BLOCK_TEXT, fonts, radius, softShadow, space, useColors, type Colors } from '@/theme';

/** Dentro de un bloque de color el texto pasa a tinta oscura (también de noche). */
const OnBlock = createContext(false);

export type Tone = 'surface' | 'coral' | 'butter' | 'lilac' | 'mint' | 'sky' | 'ink' | 'alt'
  // alias antiguos
  | 'primary' | 'lavender' | 'sage';

export function toneColor(c: Colors, tone: Tone): string {
  switch (tone) {
    case 'coral':
    case 'primary':
      return c.coral;
    case 'butter':
      return c.butter;
    case 'lilac':
    case 'lavender':
      return c.lilac;
    case 'mint':
    case 'sage':
      return c.mint;
    case 'sky':
      return c.sky;
    case 'ink':
      return c.ink;
    case 'alt':
      return c.surfaceAlt;
    default:
      return c.surface;
  }
}

const isBlock = (tone: Tone) => tone !== 'surface' && tone !== 'alt' && tone !== 'ink';

export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  contentStyle,
  background,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom')[];
  contentStyle?: StyleProp<ViewStyle>;
  background?: string;
}) {
  const c = useColors();
  const inner = [styles.screenContent, contentStyle];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: background ?? c.background }} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

type TxtVariant = 'display' | 'title' | 'h2' | 'h3' | 'body' | 'bodyBold' | 'small' | 'muted' | 'label' | 'hand';

export function Txt({
  children,
  variant = 'body',
  style,
  center,
  color,
  numberOfLines,
}: {
  children: ReactNode;
  variant?: TxtVariant;
  style?: StyleProp<TextStyle>;
  center?: boolean;
  color?: string;
  numberOfLines?: number;
}) {
  const c = useColors();
  const onBlock = useContext(OnBlock);
  const base = onBlock ? BLOCK_TEXT : c.text;
  const muted = onBlock ? BLOCK_MUTED : c.textMuted;
  const v: Record<TxtVariant, TextStyle> = {
    display: { fontFamily: fonts.title, fontSize: 56, lineHeight: 58, letterSpacing: -1.2 },
    title: { fontFamily: fonts.title, fontSize: 36, lineHeight: 40, letterSpacing: -0.6 },
    h2: { fontFamily: fonts.title, fontSize: 26, lineHeight: 31, letterSpacing: -0.3 },
    h3: { fontFamily: fonts.bodyExtra, fontSize: 17, lineHeight: 23 },
    body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
    bodyBold: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 23 },
    small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
    muted: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: muted },
    label: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 15, letterSpacing: 1.6, textTransform: 'uppercase', color: muted },
    hand: { fontFamily: fonts.hand, fontSize: 24, lineHeight: 28 },
  };
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[{ color: base }, v[variant], center && { textAlign: 'center' }, color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

/** Una palabra en cursiva frambuesa dentro de un titular, como en Ethos. */
export function Em({ children }: { children: ReactNode }) {
  const c = useColors();
  return <Text style={{ fontFamily: fonts.titleItalic, color: c.accent }}>{children}</Text>;
}

/** Tarjeta con sombra suave. Los tonos son tintes claros de papel. */
export function Card({
  children,
  style,
  tone = 'surface',
  onPress,
  lift,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: Tone;
  onPress?: () => void;
  /** Relieve inferior, para piezas que se pulsan. */
  lift?: boolean;
}) {
  const c = useColors();
  const body = (
    <OnBlock.Provider value={isBlock(tone)}>
      <View
        style={[
          styles.card,
          { backgroundColor: toneColor(c, tone), borderColor: tone === 'surface' ? c.hairline : 'transparent' },
          (tone === 'surface' || lift) && softShadow,
          style,
        ]}>
        {children}
      </View>
    </OnBlock.Provider>
  );
  if (!onPress) return body;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] })}>
      {body}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  style,
  haptic = true,
  small,
}: {
  title: string;
  onPress?: () => unknown;
  /** primary y love = frambuesa; secondary = blanco con línea fina; ghost = solo texto */
  variant?: 'primary' | 'love' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
  small?: boolean;
}) {
  const c = useColors();
  const [busy, setBusy] = useState(false);
  const bg = { primary: c.accent, love: c.accent, secondary: c.surface, ghost: 'transparent', danger: 'transparent' }[variant];
  const fg = { primary: '#FFF6F0', love: '#FFF6F0', secondary: c.text, ghost: c.text, danger: c.danger }[variant];
  const filled = variant === 'primary' || variant === 'love';
  const isLoading = loading || busy;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || isLoading}
      onPress={async () => {
        if (haptic && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const r = onPress?.();
        if (r instanceof Promise) {
          setBusy(true);
          try {
            await r;
          } finally {
            setBusy(false);
          }
        }
      }}
      style={({ pressed }) => [
        styles.button,
        small && { minHeight: 42, paddingHorizontal: space.md },
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.88 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] },
        filled && !disabled && accentShadow,
        (variant === 'secondary' || variant === 'danger') && { borderWidth: 1, borderColor: variant === 'danger' ? c.danger : c.border },
        style,
      ]}>
      {isLoading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text style={{ color: fg, fontFamily: fonts.bodyExtra, fontSize: small ? 15 : 16 }}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** Botón redondo solo con icono (siempre con etiqueta accesible). */
export function IconButton({
  icon,
  label,
  onPress,
  tone = 'surface',
  size = 44,
}: {
  icon: ReactNode;
  label: string;
  onPress?: () => void;
  tone?: Tone;
  size?: number;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: tone === 'surface' ? 1 : 0,
        borderColor: c.hairline,
        backgroundColor: toneColor(c, tone),
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.8 : 1,
        ...(tone === 'surface' ? softShadow : {}),
      })}>
      {icon}
    </Pressable>
  );
}

export function Input(props: TextInputProps & { label?: string; error?: string | null }) {
  const c = useColors();
  const { label, error, style, ...rest } = props;
  return (
    <View style={{ gap: space.xs }}>
      {label ? <Txt variant="label">{label}</Txt> : null}
      <TextInput
        placeholderTextColor={c.textMuted}
        {...rest}
        style={[
          styles.input,
          { backgroundColor: c.surface, color: c.text, borderColor: error ? c.danger : c.border },
          rest.multiline && { minHeight: 100, textAlignVertical: 'top' },
          style,
        ]}
      />
      {error ? (
        <Txt variant="small" color={c.danger}>
          {error}
        </Txt>
      ) : null}
    </View>
  );
}

/** Fecha como DD/MM/AAAA, sin depender de selectores nativos. */
export function DateInput({
  label,
  value,
  onChange,
  placeholder,
  error,
}: {
  label?: string;
  value: DayKey | null;
  onChange: (v: DayKey | null, raw: string) => void;
  placeholder: string;
  error?: string | null;
}) {
  const [raw, setRaw] = useState(value ? `${value.slice(8, 10)}/${value.slice(5, 7)}/${value.slice(0, 4)}` : '');
  return (
    <Input
      label={label}
      value={raw}
      placeholder={placeholder}
      keyboardType="number-pad"
      maxLength={10}
      error={error}
      onChangeText={(text) => {
        const digits = text.replace(/\D/g, '').slice(0, 8);
        let formatted = digits;
        if (digits.length > 4) formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        else if (digits.length > 2) formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        setRaw(formatted);
        if (digits.length === 8) {
          const key = `${digits.slice(4)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;
          onChange(isValidDayKey(key) ? key : null, formatted);
        } else onChange(null, formatted);
      }}
    />
  );
}

export function ProgressBar({ value, color, height = 10 }: { value: number; color: string; height?: number }) {
  const c = useColors();
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View
      style={{
        height,
        borderRadius: radius.pill,
        backgroundColor: c.hairline,
        overflow: 'hidden',
      }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: radius.pill, backgroundColor: color }} />
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  style,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? c.ink : c.surface, borderColor: selected ? c.ink : c.border },
        style,
      ]}>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: selected ? c.onInk : c.text }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, gap = space.sm, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, { gap }, style]}>{children}</View>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: space.sm }}>
      <Txt variant="label">{children}</Txt>
      {right}
    </Row>
  );
}

export function Badge({ label, tone = 'ink' }: { label: string; tone?: 'ink' | 'lavender' | 'primary' | 'sage' | 'butter' }) {
  const c = useColors();
  const bg = { ink: '#2A0F1F', lavender: c.lilac, primary: c.coral, sage: c.mint, butter: c.butter }[tone];
  const fg = tone === 'ink' ? '#FFF6F0' : BLOCK_TEXT;
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3 }}>
      <Text style={{ fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1, color: fg }}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContent: { padding: space.md, paddingBottom: 120, gap: space.md },
  card: {
    borderRadius: radius.lg,
    padding: 18,
    gap: space.sm,
    borderWidth: 1,
  },
  button: {
    minHeight: 56,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  chip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
});
