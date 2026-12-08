# BULLA EN VIVO — ¡Que no se caiga el servicio!

Videojuego web educativo para practicar comunicación interna, coordinación y trabajo en equipo en BULLA Restobar. La experiencia es individual, con cooperación simulada entre Cocina, Servicio, Caja, Limpieza y Administración.

## Requisitos

- Node.js 20 o superior.
- npm, pnpm o un gestor compatible. Este proyecto se validó con Node 24.22.3 y pnpm 11.25.0.

## Instalación y ejecución

```bash
pnpm install
pnpm dev
```

Vite mostrará la URL local, normalmente `http://localhost:5173`. Para probar en otro dispositivo de la misma red:

```bash
pnpm dev --host 0.0.0.0
```

Comandos disponibles:

```bash
pnpm typecheck   # validación TypeScript
pnpm test        # pruebas unitarias de lógica
pnpm build       # compilación de producción en dist/
pnpm preview     # vista previa de dist/
```

Con npm se pueden usar los comandos equivalentes (`npm install`, `npm run dev`, etc.).

## Funcionalidades

- Modo principal `Turno BULLA`: partida individual de 90 segundos con seis mesas, eventos simultáneos, prioridades y consecuencias.
- Flujo dinámico de mesas: atención, comanda, preparación, entrega, cuenta, limpieza y nueva ocupación.
- Incidencias entre Cocina, Servicio, Caja y Limpieza con límites de tiempo y decisiones seguras.
- Resultado del turno con puntos, platos entregados, incidencias resueltas y consecuencias acumuladas.
- Menú, tutorial, selección de rol, cinco niveles y quince misiones.
- Arte HD nuevo para el salón, cocina, caja, limpieza, administración y los cinco roles.
- Portada cinética con salón HD, título animado por letras, comandas flotantes y actividad ambiental.
- Tipografías variables Fraunces y Manrope empaquetadas localmente, sin depender de servicios externos.
- Transiciones y microinteracciones compartidas en niveles, roles, misiones, alertas y resultados, con soporte para `prefers-reduced-motion`.
- Platos bolivianos integrados: silpancho, pique macho, sopa de maní, salteña, chicharrón y api con buñuelo.
- Briefing previo a cada misión con situación, objetivo, contexto y pista.
- Música generativa propia por nivel, cuenta regresiva desde el nivel 2 y rachas de aciertos.
- Música ambiental propia para el lobby, activable en la portada y vinculada al volumen general.
- Resultado del entrenamiento con acceso a niveles, repetición y avance contextual a la siguiente misión o nivel.
- Actividades `choice`, `order`, `match` y `detect`, utilizables con ratón, teclado o toque.
- Cambios de personaje con mensajes internos simulados y confirmación.
- XP otorgada una sola vez, mejores estrellas por misión, desbloqueo secuencial y cinco insignias.
- Satisfacción simulada con retroalimentación y corrección de errores.
- Hub interactivo del restobar, resultados, progreso, sonido y reinicio confirmado.
- Persistencia local bajo la clave versionada `bulla-en-vivo-v1`; no guarda datos personales.
- Diseño adaptable desde 360 px, foco visible y soporte para `prefers-reduced-motion`.

## Arquitectura

- `src/App.tsx`: navegación y composición de pantallas.
- `src/components/Activities.tsx`: los cuatro minijuegos.
- `src/components/RushMode.tsx`: simulación dinámica del turno principal.
- `src/game/`: contratos tipados, validación, progreso y persistencia.
- `src/content.ts`: copy editorial y metadatos de roles/escenarios.
- `src/hooks/useAudio.ts`: efectos locales tolerantes a bloqueo de reproducción.
- `src/hooks/useLevelMusic.ts`: música generativa de baja intensidad, distinta por nivel.
- `src/components/GameArt.tsx`: recortes responsivos del arte HD generado.
- `src/data/`: fuente de misiones, niveles, roles, logros y manifiesto de recursos.
- `src/styles/`: tokens y estilos responsive.
- `public/assets/`: fondos, avatares, objetos, platos, insignias y sonidos.

## Progreso y reglas

El nivel siguiente se abre al completar las tres misiones del anterior. Las estrellas dependen de errores corregidos: 3 sin errores, 2 con uno o dos y 1 con tres o más. Repetir una misión puede mejorar sus estrellas, pero no vuelve a sumar XP. Las insignias se calculan al completar todas las misiones de una competencia.

Los indicadores son parte de una simulación educativa y no representan métricas laborales. Los escenarios y personajes son ilustraciones conceptuales; deben revisarse los protocolos con BULLA antes de usar el juego como material formal de capacitación.

## Alcance

Aplicación estática React + TypeScript + Vite, sin backend, cuentas, multijugador ni sincronización entre dispositivos. LocalStorage puede borrarse desde el navegador. No se implementó un service worker, por lo que el acceso totalmente offline después de cerrar la aplicación no forma parte de esta entrega.
