# Investigación: apps de pareja (noviembre 2026)

Complementa la tabla de competidores de la especificación. Búsqueda en App Store, Google Play y
comparativas de 2026, centrada en qué piden los usuarios y de qué se quejan.

## Lo que se repite en las mejores valoradas

| App | Qué hace bien | Qué tomamos |
| --- | --- | --- |
| **SumOne** | Pregunta diaria que hace crecer una mascota compartida | Base del hábito diario (ya en v1) |
| **Widgetable** | Widgets de distancia en pantalla de bloqueo y mascota que criáis juntos | Widgets y mascota, sin anuncios ni esperas |
| **Paired** | Preguntas diarias, tests y consejos con base de expertos | Juegos y tests "¿cuánto me conoces?" (v2) |
| **Between** | Espacio privado; *álbum secreto* con código o Face ID | Álbum privado con bloqueo biométrico (backlog) |
| **Lovewick** | Ideas de citas y preguntas divertidas | Planes de cita (v2) y una *lista de deseos* compartida |
| **Locket** | Foto del otro directamente en el widget | Widget de foto (v1, nativo) |
| **Duet / LoveZoom** (en español) | Preguntas diarias para parejas a distancia, a hora fija | La pregunta llega por la mañana con notificación |

## De qué se quejan (reseñas de 1–3 estrellas)

1. **Todo lo bueno detrás del muro de pago** (la queja más frecuente, ~28 % en un análisis de reseñas).
   → Nuestra versión gratis es completa; Premium añade variedad. Regla ya escrita en `game/rules.ts`.
2. **Preguntas que se repiten.** → Ciclo sin repetición por pareja (`questionOfDay`) y lotes nuevos
   generados con IA y revisados antes de publicarse.
3. **La sincronización entre los dos móviles falla o se pierden datos.** → Modelo de eventos con orden
   del servidor: los dos móviles calculan exactamente el mismo estado; envíos con reintento.
4. **Pruebas gratis que cobran por sorpresa.** → Añadir aviso 2 días antes de que acabe la prueba
   (pendiente, con RevenueCat).
5. **Cobran por persona, no por pareja.** → Una suscripción para los dos (`couples.premium_until`).
6. **Solo en inglés.** → Contenido escrito en español, no traducido; inglés mínimo.
7. **Anuncios en mitad del juego y esperas de 24 h** (Widgetable). → Sin anuncios y sin temporizadores.

## Ideas nuevas para el backlog

- Álbum privado con Face ID / huella (Between).
- Lista de deseos compartida: sitios, pelis, planes, con "¡hecho!" que da chispas.
- Notas con dibujo enviadas al widget (estaba en la especificación; falta en esta primera iteración).
- Aviso antes de que termine la prueba gratis.
- Pregunta del día a una hora elegida por la pareja.

## Fuentes

- [Best Couples Apps For iPhone In 2026 — iOS Hacker](https://ioshacker.com/apps/best-couples-apps-for-iphone)
- [7 Best Couple Apps in 2026 — Habi](https://habi.app/insights/best-couple-apps/)
- [Best Free Couples Apps in 2026 — Nuzzle](https://nuzzle-landing.pages.dev/blog/best-free-couples-apps)
- [Couples apps ranked 2026 — Unstar](https://unstar.app/blog/paired-lasting-love-nudge-evergreen-cupla-couples-apps-ranked-2026)
- [Between — reseñas (JustUseApp)](https://justuseapp.com/en/app/458035189/between-the-app-couples-love/reviews)
- [Between — App Store](https://apps.apple.com/ph/app/id458035189?l=en-gb)
- [Cozy Couples — análisis de reseñas (Kimola)](https://kimola.com/reports/unlock-relationship-insights-with-cozy-couples-app-report-google-play-en-in-154996)
- [Widgetable: Besties & Parejas — App Store](https://apps.apple.com/us/app/widgetable-%EC%A0%88%EC%B9%9C-%EC%BB%A4%ED%94%8C/id1641107226?l=es-MX)
- [Duet: Preguntas para Pareja — App Store](https://apps.apple.com/pa/app/duet-preguntas-para-pareja/id6748089635)
- [Apps para parejas — Widget Club](https://widget-club.com/es/article/recommend-apps-couple)

Nota: varias comparativas las publican fabricantes de apps de pareja; los porcentajes son orientativos.

---

# Referencias principales: Couple Joy y Widgetable

## Couple Joy (4,9★, ~40 mil valoraciones)

**Estilo:** limpio, con tarjetas y efecto cristal ("Liquid Glass"); avatares de la pareja con el
ánimo puesto encima; banners de oferta con cuenta atrás; estados vacíos animados.

| Función | En Nido |
| --- | --- |
| Pregunta diaria + chat sobre la respuesta, recordatorio si el otro no ha contestado | ✅ pregunta + reacciones con emoji (chat: pendiente) |
| Juegos: ¿Qué prefieres?, ¿Quién es más probable?, Yo nunca, De acuerdo o no, con resultado de coincidencias | ✅ los cuatro (el último, Premium) |
| Retos de dibujo | ✅ dibujos que llegan a tu pareja |
| Racha con reparación (de pago, 0,99–3,99 $) | ✅ salvavidas gratis (1/mes) y Premium (1/semana), sin cobrar por día |
| Historias de 24 h (foto, texto, dibujo) con reacciones | ⏳ necesita subir fotos (Supabase Storage) |
| Diario de recuerdos y mapa de pareja | ⏳ mismo motivo |
| Notas compartidas: viajes, compra, lista de deseos | ✅ listas compartidas (planes, viajes, pelis, compra) |
| Widgets: distancia, días juntos, cuenta atrás, último mensaje | ✅ vista previa; nativos pendientes |

**Quejas:** la versión gratis parece "una demo" (≈9 sets de preguntas), imágenes generadas con IA en
"Our Dream Home", faltan fotos en el chat de respuestas.

## Widgetable (4,8★, ~500 mil valoraciones en Google Play)

**Estilo:** pastel, colorido, mascotas de dibujo animado, metáforas físicas (tarro de ánimos con
bolitas, semillas, huevo que eclosiona), animación a pantalla completa en cada logro, widgets con
colores, fuentes y estilos de marco personalizables.

| Función | En Nido |
| --- | --- |
| Mascota compartida: comer, bañar, beber | ✅ comer, bañar, **jugar y dormir** (lo que piden sus reseñas) |
| Disfraces de temporada y muebles | ✅ armario (cabeza, cara, cuello) + hogar con 3 zonas |
| Widget "Miss you" con love bombs y contador | ✅ 5 toques (te echo de menos, abrazo, beso, buenos días, buenas noches) + contador diario |
| Mood bubble y tarro de ánimos | ✅ tarro con bolitas de colores |
| Pin It: dibujos, emojis o texto en la pantalla del otro | ✅ notas y dibujos (al widget cuando sea nativo) |
| Paquete de regalo diario | ✅ regalo diario de chispas, sin anuncios |
| Distancia, estado, sueño | ✅ distancia y estado (sueño: pendiente) |
| Planta / jardín que crece | 🟡 jardín como zona del hogar; planta propia pendiente |
| Estilos de widget | ✅ minimalista, ilustrado y color (vista previa) |

**Quejas que evitamos a propósito:** anuncios largos (hasta 100 s), comida de la mascota limitada por
anuncios, esperas de 24 h para el huevo, encuestas para ganar monedas, widgets que se quedan en negro.

## Pendiente tras esta comparativa

1. Fotos: historias de 24 h, foto al widget del otro, diario de recuerdos y mapa (Supabase Storage).
2. Ilustraciones propias de la mascota (ahora emojis): especie × etapa × expresión, con capas para accesorios.
3. Widgets nativos con estilos.
4. Chat sobre la respuesta del día y recordatorio al otro.

Fuentes: [Couple Joy — App Store](https://apps.apple.com/us/app/couple-joy-relationship-app/id1624758651),
[Couple Joy — screensdesign](https://screensdesign.com/showcase/couple-joy-relationship-app),
[Couple Joy — WhistleOut](https://www.whistleout.com/CellPhones/Apps/couple-joy-relationship-app),
[Widgetable — App Store](https://apps.apple.com/us/app/widgetable-%EC%A0%88%EC%B9%9C-%EC%BB%A4%ED%94%8C/id1641107226),
[Widgetable — screensdesign](https://screensdesign.com/showcase/widgetable-besties-couples),
[Widgetable — AppGoblin](https://appgoblin.info/apps/com.widgetable.theme.android).


---

# Rediseño visual: "diorama de juguete" (noviembre 2026)

Lienzo de diseño: https://claude.ai/artifact/FDmvsYYv7fAmdq35zeVEcX (Inicio, Bienvenida, Pregunta, Juegos, Nosotros y Sistema visual).

**Qué fallaba:** todas las tarjetas iguales (mismo radio, sombra y peso), emojis como iconos, pasteles lavados
con poco contraste y una mascota sin escenario.

**Qué tomamos de otras apps:**
- SumOne / Widgetable: la mascota vive en una escena que ocupa media pantalla y "habla" con bocadillos.
- Widgetable / Duolingo: bloques de color sólido, números enormes y botones con relieve que piden ser pulsados.
- Couple Joy: los dos avatares (con el ánimo de hoy) arriba del todo.
- Locket / Paired: barra de navegación flotante con una acción central (aquí, el corazón de "te echo de menos").

**Sistema:** contorno de tinta ciruela (#2E1F3A) de 2,5 px y relieve inferior de 6 px; fondo crema; un color por
función (coral = cariño, mantequilla = racha y chispas, lila = pregunta, menta = cuidados, cielo = distancia y
ánimo); Fredoka para títulos y números, Nunito para texto; iconos de trazo propios; mascota en vector con
expresión según su estado (feliz, bien, con hambre de mimos, triste) y modo noche ciruela.


---

# Regalos: referencia Ethos (tryethos.io)

Ethos hace regalos digitales que se abren como una historia interactiva: fotos, palabras y una canción,
enviados por enlace o QR, sin que quien lo recibe tenga la app. 54 plantillas, 2 gratis (The Letter y
Constellations) y el resto a 11,99 $ cada una, pago único.

**Qué hemos adoptado:**
- Escenas en vez de tarjetas: cada plantilla se recorre tocando o manteniendo pulsado, con su propia estética.
- Dos plantillas gratis: la carta con sello de lacre (se mantiene pulsado para romperlo) y Constelaciones
  (cada foto o frase es una estrella que hay que encontrar en el cielo).
- Nuevas plantillas: Globos (cada uno esconde una foto o frase), Tarro de razones y Galleta de la fortuna.
- Canción en cualquier regalo, portada "X ha hecho esto para ti" y contador de aperturas ("Lo ha abierto 3 veces").

**Nuestra diferencia:** los regalos viven dentro del hábito diario (la pareja ya está en la app, gana chispas
y la mascota lo celebra) y, cuando la app guarde suficientes fotos y respuestas, se podrán proponer regalos
ya montados antes de cada fecha. En la web de regalos (pendiente) quien no tenga la app podrá abrirlos con
un enlace, como en Ethos.

**Ideas de Ethos para más adelante:** Music Box / Vinilo (la canción como protagonista), Polaroids,
Snow Globe (agitar el móvil), Our Timeline, cuenta atrás a medianoche, Text Thread y plantillas de temporada
(Navidad, Halloween, San Valentín).

Fuente: [tryethos.io](https://tryethos.io)


---

# Estilo visual definitivo: editorial, como Ethos (noviembre 2026)

Sustituye al "diorama de juguete": la app debe sentirse profesional y bonita, no un juego.

- **Paleta:** crema rosado #FFF6F0, tinta ciruela #24121B / #2A0F1F, un único acento frambuesa #B0245A
  y tintes de papel (rosa, melocotón, lila, menta, cielo) para las tarjetas. Modo noche en berenjena #1E0B16.
- **Tipografía:** Newsreader (serif fina) para titulares y cifras, con una palabra en cursiva frambuesa;
  Schibsted Grotesk para el texto; JetBrains Mono en mayúsculas espaciadas para etiquetas; Caveat para lo
  que "escribe a mano" la mascota.
- **Formas:** tarjetas redondeadas con sombra suave y línea fina; botones en píldora frambuesa con resplandor;
  barra de navegación blanca flotante; polaroid inclinada en la bienvenida. Sin contornos gruesos ni relieves.
- **Composición:** saludo editorial ("Buenas tardes, *Samuel*"), cifras en fila como en la home de Ethos,
  listas con flechas en vez de botones-bloque.


## Regalos como escenas de Ethos (demos analizadas: The Letter, Constellations, Balloons, Jar of Reasons, Scrapbook, Music Box, Bouquet, Keepsake)

Cada regalo es una escena a pantalla completa:
- **Fondo con textura según la plantilla:** madera con bokeh y luz de vela (carta), cielo nocturno con estrellas
  (constelaciones), lunares (caja de globos), vichy rosa (tarro, vales), papel de rayas (álbum), papel (galleta,
  rasca, mapa).
- **Objeto protagonista realista:** sobre con cordel y sello de lacre con la inicial, carta del constelario con
  borde dorado, caja con lazo y globos con brillo, tarro de cristal con tela de cuadros y etiqueta "PARA Alex".
- **Pegatinas sueltas** (flores, corazones, mariposas, cerezas) y fotos como polaroids con cinta.
- **Tipografía:** "LUCÍA → ALEX" en mono espaciada, título en serif cursiva, cartas y notas a mano.
- **Instrucción en una píldora** ("MANTÉN PULSADO EL SELLO", "TOCA EL TARRO") y firma "Hecho con Nido".
- **Galería:** miniatura de la escena, número en mono, nombre en serif, descripción y "Crear este regalo".
