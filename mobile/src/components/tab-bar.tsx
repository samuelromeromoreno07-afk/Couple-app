import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { BLOCK_TEXT, fonts, stroke, useColors } from '@/theme';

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
        <View
          style={{
            width: 44,
            height: 34,
            borderRadius: 17,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: focused ? c.background : 'transparent',
          }}>
          <Icon name={ICONS[route.name]} color={focused ? c.text : c.onInk} size={22} />
        </View>
        <Text style={{ fontFamily: fonts.bodyExtra, fontSize: 10, color: c.onInk, opacity: focused ? 1 : 0.75 }}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: Math.max(insets.bottom, 12), paddingHorizontal: 16 }}>
      <View
        style={{
          height: 66,
          borderRadius: 33,
          backgroundColor: c.ink,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingHorizontal: 6,
        }}>
        {left.map(tab)}
        <Animated.View style={[{ marginTop: -34 }, heartStyle]}>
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
              width: 68,
              height: 68,
              borderRadius: 34,
              backgroundColor: c.coral,
              borderWidth: 3,
              borderColor: c.border,
              borderBottomWidth: pressed ? 3 : stroke.lift + 1,
              alignItems: 'center',
              justifyContent: 'center',
            })}>
            <Icon name={sent ? 'check' : 'heart'} size={30} color={BLOCK_TEXT} fill={sent ? 'none' : '#FFF6EC'} strokeWidth={2.4} />
          </Pressable>
        </Animated.View>
        {right.map(tab)}
      </View>
    </View>
  );
}
