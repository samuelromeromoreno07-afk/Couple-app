# Nido 🐣

App de pareja en español (e inglés) que une tres cosas: un **hábito diario gamificado**
(pregunta del día, mascota y hogar compartidos, racha), **sentir al otro durante el día**
(notas, toques, ánimo, distancia aproximada, widgets) y **regalos interactivos** para los
momentos especiales. Sin anuncios y con una sola suscripción para los dos.

> Nombre provisional: *Nido* (pendiente de validar marca y dominio).

## Qué hay ya

| Parte | Estado |
| --- | --- |
| Onboarding: perfil (18+), elegir mascota, código de 6 caracteres / WhatsApp, huevo que espera, nacimiento | ✅ |
| Pregunta del día (la respuesta del otro se desbloquea al contestar) + historial | ✅ |
| Mascota con 5 etapas y 3 barras (cariño, conversación, diversión) que nunca muere | ✅ |
| Chispas, niveles de pareja, hogar con 3 zonas para decorar, trofeos de racha | ✅ |
| Racha de pareja con salvavidas (1 al mes gratis, 1 a la semana Premium) | ✅ |
| Notas, "te echo de menos", estado de ánimo + tarro de ánimos, estado manual | ✅ |
| Contador de días, cuenta atrás para veros, aniversario, cumpleaños y fechas propias | ✅ |
| Distancia aproximada: doble consentimiento, mutua, redondeada, pausable, sin coordenadas guardadas | ✅ |
| Reto del día | ✅ |
| Juegos para dos: ¿Qué prefieres?, ¿Quién es más probable?, Yo nunca, De acuerdo o no | ✅ |
| Cuidar a la mascota (comer, bañar, jugar, dormir) y armario de accesorios | ✅ |
| 5 "love bombs" con contador, dibujos, reacciones a la respuesta, regalo diario | ✅ |
| Listas compartidas (planes, viajes, pelis, compra) y tarro de ánimos | ✅ |
| Galería de widgets con 3 estilos | 🟡 (vista previa; nativos pendientes) |
| Regalos (inspirados en Ethos): 10 plantillas — carta con sello de lacre y constelaciones (gratis), globos, tarro de razones, galleta de la fortuna, álbum, tarta, rasca y gana, mapa y vales —, canción en todas, portada "X ha hecho esto para ti", contador de aperturas y vales canjeables | ✅ (falta la web para abrirlos sin la app) |
| Fotos para la pareja (widget de foto) y diario de recuerdos | ✅ (en local; subida al servidor pendiente) |
| Recordatorios locales: pregunta por la mañana y aviso de racha por la noche | ✅ |
| Preguntas extra por categoría (Premium) y banco de 98 preguntas | ✅ |
| Muro Premium (diseño); pagos con RevenueCat | 🟡 (sin pagos reales) |
| Español / inglés, modo claro / noche | ✅ |
| Backend Supabase (SQL + RLS + tiempo real), probado contra Postgres | ✅ |
| Widgets nativos (WidgetKit / Glance), notificaciones push, web de regalos, IA de contenido | ⏳ siguientes pasos |

## Probarlo

```bash
cd mobile
npm install
npm start        # "w" para abrirlo en el navegador, o el QR con Expo Go en el móvil
```

Sin configurar nada arranca en **modo demo**: todo se guarda en el móvil y tu pareja
("Alex") está simulada y te responde, para probar el flujo completo con un solo teléfono.

### Con servidor (Supabase)

1. Crea un proyecto en Supabase y activa **Authentication → Anonymous sign-ins**.
2. Aplica la migración: `supabase db push` (o pega `supabase/migrations/*.sql` en el SQL Editor).
3. Copia `mobile/.env.example` a `mobile/.env.local` con la URL y la *anon key*.
4. `npm start` → ya funciona entre dos móviles reales.

## Estructura

```
mobile/     App Expo (React Native) — ver mobile/README.md
supabase/   Migraciones SQL: parejas, eventos, RLS, emparejamiento, distancia, borrado (RGPD)
docs/       Investigación de competencia (incluye Couple Joy y Widgetable) y decisiones
```

## Siguientes pasos

1. **Widgets nativos** (iOS WidgetKit con extensión, Android Glance) leyendo el estado compartido
   y refrescados con notificaciones silenciosas.
2. **Notificaciones push** (Expo Notifications + función de Supabase al insertar eventos).
3. **Web de regalos** (Next.js en Vercel): cada regalo es una plantilla con datos; enlace y QR;
   "Lo ha abierto" y "Descarga la app con tu pareja".
4. **Pagos** con RevenueCat (suscripción de pareja) y Stripe para regalos sueltos en la web.
5. **Ilustraciones** propias de la mascota y el hogar (ahora son emojis provisionales).
6. Fotos al widget del otro, notas con dibujo, preguntas extra Premium, cuentas Apple/Google.

### Límites conocidos de esta primera iteración

- La respuesta del otro a la pregunta del día se oculta en la app, pero llega al móvil antes
  de contestar. Para blindarlo, mover las respuestas a una tabla con RLS que solo las muestre
  cuando las dos existan.
- El estado Premium entra en el cálculo de la racha (salvavidas semanal): si caduca, conviene
  guardar el cambio como evento para que el historial no se recalcule distinto.
