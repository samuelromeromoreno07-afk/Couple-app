import * as Haptics from 'expo-haptics';
import { useState, type ReactNode } from 'react';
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
import { fonts, radius, space, useColors } from '@/theme';

export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  contentStyle,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom')[];
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const inner = [styles.screenContent, contentStyle];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

type TxtVariant = 'title' | 'h2' | 'h3' | 'body' | 'bodyBold' | 'small' | 'muted';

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
  const v: Record<TxtVariant, TextStyle> = {
    title: { fontFamily: fonts.titleBold, fontSize: 32, lineHeight: 38 },
    h2: { fontFamily: fonts.title, fontSize: 24, lineHeight: 30 },
    h3: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24 },
    body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
    bodyBold: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 23 },
    small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
    muted: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: c.textMuted },
  };
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[{ color: c.text }, v[variant], center && { textAlign: 'center' }, color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

export function Card({
  children,
  style,
  tone = 'surface',
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'surface' | 'primary' | 'lavender' | 'sage' | 'alt';
  onPress?: () => void;
}) {
  const c = useColors();
  const bg = { surface: c.surface, primary: c.primarySoft, lavender: c.lavenderSoft, sage: c.sageSoft, alt: c.surfaceAlt }[tone];
  const body = (
    <View style={[styles.card, { backgroundColor: bg, shadowColor: c.shadow, borderColor: c.border }, style]}>{children}</View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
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
}: {
  title: string;
  onPress?: () => unknown;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
}) {
  const c = useColors();
  const [busy, setBusy] = useState(false);
  const bg = { primary: c.primary, secondary: c.surfaceAlt, ghost: 'transparent', danger: 'transparent' }[variant];
  const fg = { primary: c.primaryText, secondary: c.text, ghost: c.primary, danger: c.danger }[variant];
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
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        variant === 'danger' && { borderWidth: 1.5, borderColor: c.danger },
        style,
      ]}>
      {isLoading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text style={{ color: fg, fontFamily: fonts.bodyExtra, fontSize: 16 }}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Input(props: TextInputProps & { label?: string; error?: string | null }) {
  const c = useColors();
  const { label, error, style, ...rest } = props;
  return (
    <View style={{ gap: space.xs }}>
      {label ? <Txt variant="bodyBold">{label}</Txt> : null}
      <TextInput
        placeholderTextColor={c.textMuted}
        {...rest}
        style={[
          styles.input,
          { backgroundColor: c.surface, color: c.text, borderColor: error ? c.danger : c.border },
          rest.multiline && { minHeight: 96, textAlignVertical: 'top' },
          style,
        ]}
      />
      {error ? <Txt variant="small" color={c.danger}>{error}</Txt> : null}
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
    <View style={{ height, borderRadius: radius.pill, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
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
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? c.primary : c.surface, borderColor: selected ? c.primary : c.border },
        style,
      ]}>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: selected ? c.primaryText : c.text }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, gap = space.sm, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, { gap }, style]}>{children}</View>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: space.sm }}>
      <Txt variant="h3">{children}</Txt>
      {right}
    </Row>
  );
}

export function Badge({ label, tone = 'lavender' }: { label: string; tone?: 'lavender' | 'primary' | 'sage' }) {
  const c = useColors();
  const bg = { lavender: c.lavender, primary: c.primary, sage: c.sage }[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
      <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 11, color: '#fff' }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContent: { padding: space.md, paddingBottom: space.xl * 2, gap: space.md },
  card: {
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  button: {
    minHeight: 54,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  chip: { borderWidth: 1.5, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
});
