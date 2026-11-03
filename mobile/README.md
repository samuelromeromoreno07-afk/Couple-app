# Nido · app móvil

App de Expo (React Native) para iPhone y Android. Ver el [README general](../README.md).

```bash
npm install
npm start          # abre Expo; pulsa "w" para web, o escanea el QR con Expo Go
npm test           # tests de la lógica del juego
npm run typecheck
npm run lint
```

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
