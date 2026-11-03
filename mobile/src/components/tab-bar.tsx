import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { accentShadow, fonts, softShadow, useColors } from '@/theme';

import { Icon, type IconName } from './icons';

const ICONS: Record<string, IconName> = { home: 'home', question: 'play', us: 'users', gifts: 'gift' };

/**
 * Barra flotante de tinta con un corazón en el centro: un toque y le llega a
 * tu pareja un "te echo de menos" (el gesto más usado en estas apps).
 */
export function TabBar({ state, navigateToTab, descriptors }: BottomTabBarProps) {
  const c = useColors();
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const publish = useApp((s) => s.publish);
  const [sent, setSent] = useState(false);
  const pop = useSharedValue(1);
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const routes = state.routes.filter((r) => ICONS[r.name]);
  const left = routes.slice(0, 2);
  const right = routes.slice(2);

  const tab = (route: (typeof routes)[number]) => {
    const focused = state.routes[state.index]?.key === route.key;
    const label = (descriptors[route.key]?.options.title as string) ?? route.name;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: focused }}
        onPress={() => {
          if (!focused) navigateToTab(route.key);
        }}
        style={{ alignItems: 'center', justifyContent: 'center', width: 58, height: 52, gap: 2 }}>
        <Icon name={ICONS[route.name]} color={focused ? c.accent : c.textMuted} size={22} strokeWidth={focused ? 2.3 : 1.9} />
        <Text style={{ fontFamily: focused ? fonts.bodyExtra : fonts.body, fontSize: 11, color: focused ? c.accent : c.textMuted }}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: Math.max(insets.bottom, 12), paddingHorizontal: 16 }}>
      <View
        style={{
          height: 68,
          borderRadius: 34,
          backgroundColor: c.surface,
          borderWidth: 1,
          borderColor: c.hairline,
          ...softShadow,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingHorizontal: 6,
        }}>
        {left.map(tab)}
        <Animated.View style={[{ marginTop: -30 }, heartStyle]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.touches.kinds.miss_you}
            onPress={async () => {
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              pop.set(withSequence(withTiming(1.25, { duration: 120 }), withSpring(1, { damping: 5 })));
              await publish({ type: 'touch', kind: 'miss_you' });
              setSent(true);
              setTimeout(() => setSent(false), 1500);
            }}
            style={({ pressed }) => ({
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: c.accent,
              borderWidth: 4,
              borderColor: c.background,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.9 : 1,
              ...accentShadow,
            })}>
            <Icon name={sent ? 'check' : 'heart'} size={26} color="#FFF6F0" fill={sent ? 'none' : '#FFF6F0'} strokeWidth={2} />
          </Pressable>
        </Animated.View>
        {right.map(tab)}
      </View>
    </View>
  );
}
