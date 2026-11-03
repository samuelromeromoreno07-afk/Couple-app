// Importamos solo los grosores que usamos para no inflar la app
import { Caveat_500Medium } from '@expo-google-fonts/caveat/500Medium';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader/400Regular';
import { Newsreader_400Regular_Italic } from '@expo-google-fonts/newsreader/400Regular_Italic';
import { Newsreader_500Medium } from '@expo-google-fonts/newsreader/500Medium';
import { SchibstedGrotesk_400Regular } from '@expo-google-fonts/schibsted-grotesk/400Regular';
import { SchibstedGrotesk_500Medium } from '@expo-google-fonts/schibsted-grotesk/500Medium';
import { SchibstedGrotesk_600SemiBold } from '@expo-google-fonts/schibsted-grotesk/600SemiBold';
import { DarkTheme, DefaultTheme, router, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PartnerToast } from '@/components/partner-toast';
import { useCouple, useSync } from '@/data/hooks';
import { PHASE_HOME, phaseOf, type Phase } from '@/data/phase';
import { syncReminders } from '@/data/reminders';
import { useApp } from '@/data/store';
import { useT } from '@/i18n';
import { useColors, useIsDark } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
    SchibstedGrotesk_400Regular,
    SchibstedGrotesk_500Medium,
    SchibstedGrotesk_600SemiBold,
    Caveat_500Medium,
    JetBrainsMono_500Medium,
  });
  const hydrated = useApp((s) => s.hydrated);
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function AppNavigator() {
  useSync();
  const c = useColors();
  const dark = useIsDark();
  const coupleId = useApp((s) => s.coupleId);
  const hatchSeen = useApp((s) => s.hatchSeen);
  const { paired, streak } = useCouple();
  const remindersOn = useApp((s) => s.remindersOn);
  const { t } = useT();
  const phase = phaseOf(coupleId, paired, hatchSeen);
  const prevPhase = useRef<Phase>(phase);

  // Al cambiar de fase (crear pareja, entrar la pareja, nacer la mascota, desemparejar)
  // llevamos a cada uno a la pantalla que toca.
  useEffect(() => {
    const prev = prevPhase.current;
    if (prev === phase) return;
    prevPhase.current = phase;
    // Esperamos un tick para que el Stack aplique antes los nuevos guards.
    const id = setTimeout(() => {
      if (prev === 'hatch' && phase === 'app') {
        router.replace('/question');
        // Prueba gratis justo después de emparejarse, cuando la ilusión está más alta.
        router.push({ pathname: '/premium', params: { trial: '1' } });
      } else {
        router.replace(PHASE_HOME[phase]);
      }
    }, 0);
    return () => clearTimeout(id);
  }, [phase]);

  // Recordatorios locales: se reprograman al cumplir la racha o cambiar de idioma
  useEffect(() => {
    if (!remindersOn || !paired) return;
    syncReminders(t.reminders, streak.doneToday).catch(() => {});
  }, [remindersOn, paired, streak.doneToday, t.reminders]);

  const base = dark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, background: c.background, card: c.surface, text: c.text, primary: c.primary, border: c.border },
  };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="index" />
        {/* Regalo abierto desde un enlace: público, sin cuenta */}
        <Stack.Screen name="r" />
        {/* 1. Sin pareja: bienvenida, perfil, mascota o código */}
        <Stack.Protected guard={!coupleId}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="pet-choice" />
          <Stack.Screen name="join" />
        </Stack.Protected>

        {/* 2. Pareja creada, esperando a que entre el otro: la mascota espera en el huevo */}
        <Stack.Protected guard={!!coupleId && !paired}>
          <Stack.Screen name="invite" />
        </Stack.Protected>

        {/* 3. Recién emparejados: nace la mascota */}
        <Stack.Protected guard={paired && !hatchSeen}>
          <Stack.Screen name="hatch" />
        </Stack.Protected>

        {/* 4. La app */}
        <Stack.Protected guard={paired && hatchSeen}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="shop" options={{ presentation: 'modal' }} />
          <Stack.Screen name="premium" options={{ presentation: 'modal' }} />
          <Stack.Screen name="gift/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="gift/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          <Stack.Screen name="memories" />
          <Stack.Screen name="questions/[cat]" />
          <Stack.Screen name="game/[id]" />
          <Stack.Screen name="doodle" options={{ presentation: 'modal' }} />
          <Stack.Screen name="lists" options={{ presentation: 'modal' }} />
          <Stack.Screen name="widgets" options={{ presentation: 'modal' }} />
          <Stack.Screen name="settings" options={{ presentation: 'modal' }} />
        </Stack.Protected>
      </Stack>
      {paired && hatchSeen ? <PartnerToast /> : null}
    </ThemeProvider>
  );
}
