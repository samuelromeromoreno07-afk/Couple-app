# Nido · app móvil

App de Expo (React Native) para iPhone y Android. Ver el [README general](../README.md).

```bash
npm install
npm start          # abre Expo; escanea el QR con Expo Go (o pulsa "w" para web)
npm test           # lógica del juego (Vitest) + recorrido de la app en React Native (Jest)
npm run typecheck
npm run lint
```

## Probar en el móvil

- **Expo Go (lo más rápido):** instala Expo Go, ejecuta `npm start` y escanea el QR. El móvil y el
  ordenador tienen que estar en la misma wifi.
- **APK de Android para instalar o pasar a otros:** `npx eas-cli@latest build --profile preview --platform android`.
  Al terminar, EAS da un enlace/QR para descargar el `.apk`.
- **iPhone:** `npx eas-cli@latest build --profile preview --platform ios` (necesita cuenta de Apple
  Developer) o `--profile development` para un dev client.
- **Compilar Android en local:** `npx expo prebuild --platform android` y luego
  `cd android && ./gradlew assembleRelease`. La carpeta `android/` se genera y no se sube al repo.

## Web de regalos (abrir un regalo con un enlace, sin la app)

El regalo va codificado dentro del enlace (`/r?g=…`), así que no necesita servidor. La misma app,
exportada para web, abre la escena a pantalla completa y al final invita a responder o descargar Nido.

- Publicar en Vercel: importa la carpeta `mobile/` (ya trae `vercel.json`) y define
  `EXPO_PUBLIC_GIFT_WEB_URL=https://tu-dominio/r` para que los enlaces apunten ahí.
- Límites hasta conectar Supabase: las fotos que solo están en el móvil no viajan en el enlace,
  y el aviso de "lo ha abierto" solo funciona dentro de la app.

## Qué está comprobado

- `expo-doctor`: 20/20 comprobaciones.
- `expo export --platform ios --platform android`: el código se empaqueta a bytecode Hermes para las dos plataformas.
- Jest con `jest-expo` y el router real (`src/__tests__/app.test.tsx`): onboarding completo, unirse con código,
  nacimiento, pregunta del día, cuidados, toques, Nosotros, un juego y cambio a inglés.
- Vitest: 25 tests de la lógica del juego (`src/game/__tests__`).

## Estructura

```
src/
  app/            Pantallas (Expo Router). Cada archivo es una ruta.
    _layout.tsx   Fuentes, tema y en qué fase está la pareja (onboarding → esperando → nacimiento → app)
    welcome, profile, pet-choice, join, invite, hatch   Onboarding
    (tabs)/       Nido (inicio), Pregunta, Nosotros, Regalos, Ajustes
    shop, premium, gift-letter                          Modales
  game/           Lógica pura y testeada: eventos, reductor, mascota, racha, chispas, distancia, fechas
  content/        Preguntas del día, retos y estados de ánimo
  data/           Store (zustand), sincronización y transportes (demo / Supabase)
  i18n/           Español (origen) e inglés
  theme/          Paleta cozy, modo noche, tipografías
  components/     UI base y la mascota
```

## Cómo se sincroniza la pareja

Todo lo que pasa (una respuesta, una nota, comprar un objeto…) es un **evento**. El servidor
solo los guarda en orden y los reparte en tiempo real; cada móvil calcula el estado (mascota,
racha, chispas, hogar) aplicando los mismos eventos con `src/game/reducer.ts`. Así los dos
ven siempre lo mismo y la lógica del juego vive en un solo sitio, con tests.

Los envíos son optimistas: se ven al instante y se confirman cuando vuelven del servidor; si no
hay conexión se reintentan al volver a la app.
