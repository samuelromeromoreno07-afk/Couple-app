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
import { BLOCK_TEXT, fonts, radius, space, stroke, useColors, type Colors } from '@/theme';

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

type TxtVariant = 'display' | 'title' | 'h2' | 'h3' | 'body' | 'bodyBold' | 'small' | 'muted' | 'label';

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
  const muted = onBlock ? '#4A3A55' : c.textMuted;
  const v: Record<TxtVariant, TextStyle> = {
    display: { fontFamily: fonts.titleBold, fontSize: 56, lineHeight: 60 },
    title: { fontFamily: fonts.titleBold, fontSize: 34, lineHeight: 38 },
    h2: { fontFamily: fonts.titleBold, fontSize: 24, lineHeight: 29 },
    h3: { fontFamily: fonts.title, fontSize: 18, lineHeight: 23 },
    body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
    bodyBold: { fontFamily: fonts.bodyExtra, fontSize: 16, lineHeight: 22 },
    small: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18 },
    muted: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: muted },
    label: { fontFamily: fonts.bodyExtra, fontSize: 12, lineHeight: 16, letterSpacing: 0.9, textTransform: 'uppercase' },
  };
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[{ color: base }, v[variant], center && { textAlign: 'center' }, color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

/** Pieza con contorno de tinta. Los tonos de color son bloques sólidos. */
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
          { backgroundColor: toneColor(c, tone), borderColor: c.border },
          (lift || onPress) && { borderBottomWidth: stroke.lift },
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
      style={({ pressed }) => ({ transform: [{ translateY: pressed ? 3 : 0 }] })}>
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
  /** primary = tinta; love = coral; secondary = blanco; ghost = solo texto */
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
  const bg = { primary: c.ink, love: c.coral, secondary: c.surface, ghost: 'transparent', danger: 'transparent' }[variant];
  const fg = { primary: c.onInk, love: BLOCK_TEXT, secondary: c.text, ghost: c.text, danger: c.danger }[variant];
  const framed = variant !== 'ghost';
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
        { backgroundColor: bg, opacity: disabled ? 0.4 : 1 },
        framed && {
          borderWidth: stroke.line,
          borderColor: variant === 'danger' ? c.danger : c.border,
          borderBottomWidth: pressed ? stroke.line : stroke.lift,
          transform: [{ translateY: pressed ? 3 : 0 }],
        },
        !framed && pressed && { opacity: 0.6 },
        style,
      ]}>
      {isLoading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text style={{ color: fg, fontFamily: fonts.title, fontSize: small ? 15 : 17 }}>{title}</Text>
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
        borderWidth: stroke.line,
        borderColor: c.border,
        backgroundColor: toneColor(c, tone),
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ translateY: pressed ? 2 : 0 }],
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
          rest.multiline && { minHeight: 100, textAlignVertical: 'top', borderRadius: radius.md },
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
        backgroundColor: c.surface,
        borderWidth: 2,
        borderColor: c.border,
        overflow: 'hidden',
      }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color }} />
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
        { backgroundColor: selected ? c.ink : c.surface, borderColor: c.border },
        style,
      ]}>
      <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 14, color: selected ? c.onInk : c.text }}>{label}</Text>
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
  const bg = { ink: c.ink, lavender: c.lilac, primary: c.coral, sage: c.mint, butter: c.butter }[tone];
  const fg = tone === 'ink' ? c.butter : BLOCK_TEXT;
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3, borderWidth: tone === 'ink' ? 0 : 2, borderColor: c.border }}>
      <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 11, letterSpacing: 0.6, color: fg }}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContent: { padding: space.md, paddingBottom: 120, gap: space.md },
  card: {
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
    borderWidth: stroke.line,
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
    borderWidth: stroke.line,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontFamily: fonts.bodyBold,
    fontSize: 16,
  },
  chip: { borderWidth: 2, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
});
