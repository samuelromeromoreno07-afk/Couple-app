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
