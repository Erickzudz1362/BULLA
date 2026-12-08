# Prompt de implementación — BULLA EN VIVO

Actúa como arquitecto principal y desarrollador senior de aplicaciones web y videojuegos 2D. Implementa en esta carpeta BULLA EN VIVO: ¡Que no se caiga el servicio!, un simulador educativo para mejorar la comunicación interna de BULLA Restobar, Cochabamba, Bolivia. Lee primero README.md y el manifiesto `src/data/assets.json`, después todos los JSON y tokens.css. Si dispones de subagentes, delega lógica, UI/UX y pruebas, define contratos, revisa e integra. No te limites a describir planes: implementa el proyecto y verifica los criterios de aceptación.

## Arquitectura y límites
- React + TypeScript + Vite, CSS puro, Lucide React y LocalStorage. Node solo para herramientas de desarrollo. No Unity, Blender, Phaser, Canvas obligatorio, backend, DB, IA en tiempo de juego ni multijugador. No dependencias remotas necesarias durante la partida.
- Genera la configuración en la carpeta existente sin borrar ni sustituir los recursos. Dependencias estables compatibles y lockfile. Importa los datos JSON; tipa roles, niveles, misiones y discriminated unions para pasos `choice`, `order`, `match`, `detect`.
- Separa componentes, datos, estado, persistencia, validadores, lógica de puntuación y estilos. No uses imágenes de `references/` como UI. La fachada SVG es conceptual. El salón `backgrounds/salon.webp` será la vista general. Seleccionar área cambia al fondo correspondiente. Servicio usa el salón. Usa los retratos en tarjetas y en el chat, no intentes convertirlos en sprites transparentes.

## Flujo y pantallas
1. Inicio con fachada, título HTML, Jugar/Continuar, instrucciones y logros. Usa fondo oscurecido y texto legible. Configuración de sonido y reinicio con confirmación.
2. Selección de rol: cinco tarjetas con avatar, responsabilidades y área. El rol inicial personaliza la vista y no limita la participación en misiones cooperativas.
3. Selección de nivel: 5 niveles, tres misiones por nivel. Solo el primero desbloqueado inicialmente. Muestra estado, XP y estrellas. El siguiente se abre cuando se completan las tres misiones del nivel anterior.
4. Vista del turno: fondo salón con cinco zonas o marcadores interactivos. Alternativa accesible por botones. HUD con XP acumulada, progreso, satisfacción simulada y alertas. No representar un mapa exacto del local. No timer obligatorio: la seguridad y la comprensión son prioritarias. Si se mide tiempo, solo informativo.
5. Misiones: usa exactamente las 15 misiones de `missions.json`. Cada paso muestra el rol activo, su avatar y escenario adecuado (servicio = salón). Para cambios de rol muestra un mensaje simulado con emisor, receptor y confirmación; no usar WhatsApp real. Mostrar imagen de alimento si existe `mission.asset`. Transición suave entre pasos, feedback específico y posibilidad de corregir errores. No permitir avanzar ante error de seguridad.
6. Resultados: XP ganada, errores, estrellas, competencias y feedback. Logros con los SVG y el JSON. Progreso y reinicio.

## Contratos de datos y reglas de interacción
- `choice`: options string[], correctIndex 0-based. Elegir, validar y mostrar feedback; avanzar únicamente al acertar.
- `order`: options string[], correctOrder array de índices 0-based. El jugador toca las tarjetas en secuencia y puede deshacer o reiniciar. Validar la secuencia completa. Drag & drop opcional, nunca único método.
- `match`: items, targets, correctPairs [[índice item, índice destino], ...]. Selección por toque/clic, posibilidad de modificar y botón validar. No revelar la solución antes de validar.
- `detect`: targets con id, label, x/y en porcentajes y asset relativo a `/assets/`; mostrar objetos dentro de una zona ilustrada sin tapar instrucciones. Selección múltiple con fallback de lista. Validar conjunto exacto `correctIds`; corregir y volver a intentar. No basar la evaluación en color únicamente.
- El jugador debe completar los pasos en orden. Los mensajes de transición reflejan la acción previa. El chat es simulado, no una mensajería real.
- Otorgar el `xp` indicado por misión una sola vez al terminar todos sus pasos. Persistir IDs de misiones completadas, puntuación acumulada derivada de IDs, mejores estrellas, logros, nivel y preferencia de sonido. No otorgar XP por repetir. Estrellas: 3 sin errores, 2 con 1–2 errores, 1 con 3 o más. Mejorar estrellas al repetir sin duplicar XP. Insignia al completar todas las misiones de una competencia. Satisfacción simulada inicia 100; disminuir 5 por intento incorrecto hasta un mínimo de 0, no afecta el desbloqueo ni bloquea la seguridad. Documentar que los indicadores son de simulación, no métricas laborales reales.
- Validar los datos de LocalStorage al cargar, usar clave versionada `bulla-en-vivo-v1`, recuperar estado inválido con defaults, no almacenar datos personales. Persistir las misiones completadas y permitir reiniciar una misión interrumpida; no prometer reanudación exacta a mitad de paso. Manejar errores de almacenamiento. Configuración con restablecimiento tras confirmación.

## Dirección de arte
- Usar `tokens.css`: carbón, crema, dorado, naranja, madera y verdes. Diseño cálido de restaurante, no dashboard empresarial ni Google Forms. UI HTML/CSS real con fondos WebP/SVG, tarjetas con marcos, estados de selección, logros, animaciones suaves y legibles. Evitar sobrecarga visual. Tipos Barlow Condensed y Nunito opcionales vía paquete fontsource, o fallbacks existentes; no requerir una CDN. Iconos de Lucide React en botones y HUD. Usar SVG existentes en minijuegos. Audio WAV local, volumen/mute, reproducir después de interacción del usuario; no autoplay. Respeta prefers-reduced-motion, foco de teclado, contrastes y objetivos táctiles de 44px. Responsive desde 360px de ancho y en escritorio. Mantén el fondo como decoración; no sacrifiques legibilidad en móvil ni cortes botones.
- En desktop usar layout de fondo con panel de misión lateral; en móvil usar imagen arriba y panel debajo. No superponer una interfaz dibujada a otra. Sin scrolling horizontal.

## Etapas de entrega
1. Scaffold, rutas/vistas y diseño base. Inventario y comprobación de rutas.
2. Motor de misiones: los 4 tipos, cambios de rol y feedback; primero probar M04.
3. Niveles, estrellas, XP, badges, guardado y ajustes.
4. Diseño responsive, animación y audio. Pruebas y corrección. Documentar cómo ejecutar el juego.

## Criterios de aceptación obligatorios
- `npm install`, `npm run build`, `npm run dev` sin errores; agrega script de typecheck y pruebas de lógica.
- Las 15 misiones tienen pasos válidos y son completables; todos los assets referenciados existen. Probar al menos un caso correcto e incorrecto por cada tipo de paso.
- Completar M04 (cocina→servicio→caja) con feedback y sin premios duplicados. Repetir mejora estrellas sin sumar XP. Nivel 2 bloqueado antes de completar nivel 1. Insignias según reglas. Recarga conserva progreso, reset funciona.
- Botones, menú, niveles, roles, juego, audio y resultados funcionales. Pruebas en 360×800 y 1366×768; si tienes herramientas de navegador, ejecuta y revisa visualmente. Reporta las pruebas realmente ejecutadas y las que no se pudieron hacer. No declares éxito sin evidencia.
- Entrega README actualizado y resumen de archivos, decisiones y limitaciones. No incorporar funciones innecesarias ni servicios de pago.
