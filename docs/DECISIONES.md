# ATACKNIMAL · Registro de decisiones

Las alternativas y el razonamiento de cada decisión están en [00-ANALISIS-FASE-0.md](00-ANALISIS-FASE-0.md) §E.
Cambiar una decisión aceptada exige una entrada nueva aquí que la sustituya; no se reescribe el historial.

| # | Tema | Decisión | Estado | Fecha | Dónde se aplica |
|---|---|---|---|---|---|
| 001 | Fuente de estadísticas | Regenerar con un sistema de presupuesto; las tablas del material sirven como referencia de identidad | ✅ Aceptada | 2026-10-28 | BALANCE §2–3 |
| 002 | León y animales del arte | Roster de 11 para el MVP; León, un arborícola y otra ave en 🧪 Expansiones | ✅ Aceptada | 2026-10-28 | BALANCE §3 |
| 003 | Fórmula de daño | `clamp(round(base + k × margen), min, max)`, parametrizada | ✅ Aceptada | 2026-10-28 | GAME_RULES §7.2 |
| 004 | Pierde el atacante | Contraataque del 50 % del daño | ✅ Aceptada | 2026-10-28 | GAME_RULES §7.3 |
| 005 | Empates | Sin daño, se consume el duelo | ✅ Aceptada | 2026-10-28 | GAME_RULES §7.1 |
| 006 | Modelo de hábitat | Afinidad aditiva simétrica (+10 / +4 / 0 / −15) | ✅ Aceptada | 2026-10-28 | GAME_RULES §6, BALANCE §4 |
| 007 | Hábitat libre | Cualquier animal puede luchar en cualquier hábitat | ✅ Aceptada | 2026-10-28 | GAME_RULES §5.1 |
| 008 | Bloqueo | 1 participación, afecta a atacante y defensor, parametrizado | ✅ Aceptada | 2026-10-28 | GAME_RULES §8 |
| 009 | Sin defensa legal | Defensa forzada con valor 0; el defensor elige la carta | ✅ Aceptada | 2026-10-28 | GAME_RULES §5.3 |
| 010 | Habilidades | Sistema guiado por datos; desactivadas en v0.1; efectos tácticos evaluados uno a uno | ✅ Aceptada | 2026-10-28 | GAME_RULES §15, BALANCE §6 |
| 011 | Rareza | Sin rareza en el MVP; futuro significado = complejidad | ✅ Aceptada | 2026-10-28 | BALANCE §10 |
| 012 | Vitalidad | 100 para todos (`baseHp` en el modelo de datos) | ✅ Aceptada | 2026-10-28 | GAME_RULES §3.2 |
| 013 | Orden 1v1 | Alternancia estricta, primer atacante sorteado | ✅ Aceptada | 2026-10-28 | GAME_RULES §9.1 |
| 014 | Bloqueos rivales | Públicos | ✅ Aceptada | 2026-10-28 | GAME_RULES §11 |
| 015 | 2v2: cartas | 2 cartas por jugador; defiende el designado; relevo si no tiene cartas activas | ✅ Aceptada | 2026-10-28 | GAME_RULES §9.2 |
| 016 | 2v2: jugador sin cartas | Asesor con marcadores; sus turnos se saltan | ✅ Aceptada | 2026-10-28 | GAME_RULES §9.2 |
| 017 | Duración máxima | 30 duelos; desempate por cartas activas y después por vitalidad | ✅ Aceptada | 2026-10-28 | GAME_RULES §10.2 |
| 018 | Cuentas | Invitado con apodo en el MVP; 🔒 autenticación pendiente | ✅ Aceptada | 2026-10-28 | ARCHITECTURE (Fase 2) |
| 019 | IA atacante | Misma política por niveles para atacar y defender | ✅ Aceptada | 2026-10-28 | GAME_RULES §12 |
| 020 | Repeticiones | Sin repetidos en un equipo; espejo permitido | ✅ Aceptada | 2026-10-28 | GAME_RULES §3.1 |
| 021 | Valores > 100 | Permitidos; la escala 1–100 es la base | ✅ Aceptada | 2026-10-28 | GAME_RULES §6 |
| 022 | Tiempos online | 30 s / 20 s, IA Fácil al agotarse, 60 s de gracia | ✅ Aceptada | 2026-10-28 | GAME_RULES §16 |
| 023 | Herramientas | npm workspaces, Vite, Fastify + Socket.IO, Drizzle, Zod, Vitest | ✅ Aceptada | 2026-10-28 | ARCHITECTURE (Fase 2) |
| 024 | Ajustes al plan | Balance inicial en la Fase 4, IA básica antes del MVP, salas + 1v1 juntas en la Fase 8 | ✅ Aceptada | 2026-10-28 | ROADMAP (Fase 2) |

## Detalles derivados pendientes de revisión

Decisiones menores tomadas al cerrar la especificación de la Fase 1. Se consideran vigentes salvo objeción: ver [GAME_RULES.md](GAME_RULES.md) §19 (D-01 a D-09) y la corrección del objetivo de duración en [BALANCE.md](BALANCE.md) §5.2.

## ⚠️ Decisiones pendientes tras la primera simulación (Fase 4a)

Datos en [BALANCE.md](BALANCE.md) §12.

### DECISIÓN PENDIENTE #025: el atacante gana el 92 % de los duelos

**Problema:** el atacante elige hábitat, carta y atributo viendo el equipo rival completo, y casi siempre encuentra una debilidad. La información oculta pierde su función y el primer jugador gana el 62 %.

- **A. Ventaja defensiva fija** (+X al valor del defensor). Es simple, pero según la tabla de márgenes necesita un +25 para llegar al objetivo. Eso aplana los perfiles: un defensor mediocre ganaría a picos.
- **B. Agotamiento de atributos del atacante:** el atributo con el que ataca un jugador queda bloqueado **para todo su equipo** durante sus próximos N ataques. No toca la regla central y obliga a salir de las combinaciones óptimas.
- **C. Hábitat sin repetir:** un jugador no puede declarar el mismo hábitat en dos ataques seguidos. Recorta las opciones de los especialistas de un hábitat (también ayuda con P-3).
- **D. Atributos enfrentados:** el defensor compara un atributo **opuesto** (Ataque contra Defensa, Velocidad contra Percepción…). Cambia la regla central y la información oculta pasaría a importar, pero es un rediseño grande.

**Recomendación:** implementar A, B y C como parámetros desactivados por defecto, simular combinaciones (por ejemplo, B + C + A con +5 o +10) y elegir la más simple que deje al atacante entre el 55 % y el 62 %. D queda en reserva si B y C no bastan. Ninguna opción cambia la regla fundamental (hábitat → carta → atributo; el defensor solo conoce hábitat y atributo).

### DECISIÓN PENDIENTE #026: Águila en Aire

- **A.** Que los animales no voladores pasen de Hostil a **Neutral** en Aire. El Águila queda con +10 relativos, como cualquier nativo en su hábitat.
- **B.** Rebajar el modificador Hostil global de −15 a −10. Afecta a todos los hábitats.
- **C.** Mantener el Aire y bajar las estadísticas del Águila. No ataca la causa.

**Recomendación: A**, en una versión de balance 0.2.0. Es coherente con "Aire = altura y espacio abierto", donde un mamífero no está en su elemento pero tampoco es imposible.

### DECISIÓN PENDIENTE #027: orden de ajustes

**Recomendación:** primero #025 (estructura), después #026 (Aire) y por último el ajuste fino de Ballena, Lobo, Tiburón y empates. Cada paso en una versión de balance nueva, con su informe comparativo.

### Resultado de #025: candidatas A, B y C descartadas por datos (2026-10-28)

Ninguna combinación alcanza el criterio acordado. Ver [BALANCE.md](BALANCE.md) §12.5. Los parámetros quedan en el motor **desactivados** (valor 0) por si sirven como ajuste fino más adelante.

### ⚠️ DECISIÓN PENDIENTE #028: cómo resolver el dominio del atacante

**Problema:** el atacante gana porque ve el equipo rival completo (cartas, vitalidad y bloqueos) y apunta siempre a su debilidad. Ocultar solo la carta atacante no compensa esa ventaja.

- **A. Equipo rival oculto hasta que se revela ("niebla").** No ves qué animales tiene el rival hasta que cada uno aparece en un duelo. Desde ese momento es público (vitalidad y bloqueos incluidos). Ambos jugadores juegan con información parcial, lo que refuerza el pilar central sin tocar la regla del turno. El diagnóstico `blind` apunta a un atacante de ~60–70 %. Cambio de interfaz: el HUD muestra siluetas "?" para las cartas rivales no reveladas.
- **B. Atributos enfrentados** (Ataque contra Defensa, Velocidad contra Percepción…). Cambia la regla central y no ataca la causa: el atacante seguiría buscando la debilidad del rival en el atributo opuesto.
- **C. Aceptar que el atacante gana casi siempre** y corregir solo el ritmo (B2+C1+A5 deja al primer jugador en 54,7 %). Es lo más simple, pero defender se reduce a elegir qué carta recibe el golpe y el pilar de información parcial pierde peso.

**Recomendación: A.** Es la única opción que ataca la causa medida. Además, hace que la elección secreta de equipo (§3.1 de GAME_RULES) importe durante toda la partida y da sentido a "leer" al rival. Antes de adoptarla la validaría con un bot que **recuerde** solo las cartas reveladas (ni `blind` ni `greedy`), con el mismo criterio: atacante entre 55 % y 62 %. #026 (Aire neutral más ajuste del Águila) se mediría después, sobre la regla elegida.

### Resultado de #028 A: equipos ocultos (2026-10-28)

Corrige la ventaja del primer jugador (62,8 % → 51,4 % con A5) pero no el éxito del atacante por duelo (~90 %). Ver [BALANCE.md](BALANCE.md) §12.6. El parámetro `hiddenTeams` queda implementado y probado, desactivado en 0.1.0.

### ⚠️ DECISIÓN PENDIENTE #029: qué objetivo de balance usamos

**Problema:** el objetivo "atacante entre 55 % y 62 % por duelo" lo propuse yo en el análisis (§J.8). Los datos indican que no es alcanzable sin romper uno de los pilares del juego.

- **A. Cambiar el objetivo y adoptar "ocultos + A5 + aire neutral" como base de 0.2.0.** Se acepta que atacar suele ganar el duelo (identidad: "golpeas en tu turno") y el equilibrio se mide con lo que decide partidas: primer jugador 48–52 %, animales 45–55 %, duración, empates y límite de duelos. La información oculta da sentido a revelar cartas y a "leer" al rival. Después se ajustan el Águila (sigue en 66 %) y los animales débiles.
- **B. Revisar la regla fundamental:** el defensor conocería el **hábitat y la carta atacante, pero no el atributo**. Defender pasaría a ser una apuesta real: eliges una carta robusta frente a los picos del atacante. Probablemente acercaría el duelo al 50–65 %, pero **no está medido** y cambia el paso 4 de tu regla principal.
- **C. Ventaja defensiva grande (~+30) o perfiles más planos.** Cumple el objetivo numérico, pero los animales pierden identidad. No lo recomiendo.

**Recomendación: A.** Respeta tu regla del turno y la identidad de los animales, y los datos muestran una partida justa entre jugadores. Si quieres explorar B, se puede medir como experimento sin adoptarla.

### ✅ #029 aceptada: opción A (2026-10-28)

- La base de la versión de balance **0.2.0** es: equipos ocultos (`hiddenTeams`), ventaja defensiva +5 (`defenderBonus`) y Aire neutral para los no voladores (resuelve también **#026**, opción A).
- **Nuevo objetivo de balance:** que atacar gane la mayoría de los duelos se considera parte de la identidad del juego. El indicador "win rate del atacante por duelo" pasa a ser **solo informativo**, con alerta únicamente si supera el 95 %. El equilibrio se mide con: primer jugador 48–52 %, animales 45–55 %, duración, empates y partidas que llegan al límite.
- **#027** queda resuelta: después de la estructura se ajustan el Águila y los animales débiles, en 0.2.0.

### ✅ Versión de balance 0.2.0 publicada (2026-10-28)

Composición final, elegida con el criterio de #029 (ninguna métrica que decide partidas en alerta, con la variante más simple que lo cumple):

- **Reglas:** equipos ocultos, ventaja defensiva +5, Aire neutral para no voladores y Hostil −10.
- **Perfiles:** ajustes de Águila, Guepardo, Lobo, Tiburón y Cocodrilo.

Detalle y resultados en [BALANCE.md](BALANCE.md) §13. GAME_RULES.md describe 0.2.0 como ruleset vigente.

## Fase 8 · Servidor y 1 vs 1 online (2026-10-28)

Decisiones técnicas tomadas durante la fase. Ninguna cambia las reglas del juego; todas son revisables.

### #030 PGlite en desarrollo y tests, PostgreSQL en producción

En esta máquina no hay PostgreSQL ni Docker. PGlite es PostgreSQL compilado a WebAssembly: se instala con npm y corre dentro del proceso. El mismo código Drizzle y las mismas migraciones funcionan con `pg` cuando se define `DATABASE_URL`.
**Riesgo:** pequeñas diferencias con un PostgreSQL real. **Mitigación:** ejecutar la suite contra PostgreSQL antes del despliegue (Fase 14). Ver [DATABASE.md](DATABASE.md).

### #031 La partida se guarda como semilla + acciones

El análisis proponía "eventos + instantáneas". Como el motor es determinista, basta con la semilla y las acciones aceptadas para reconstruir la partida exacta, con sus eventos. Es menos dato, no puede desincronizarse y un test lo comprueba. Las acciones guardan su origen: jugador, tiempo agotado o abandono.

### #032 El reloj del turno viaja como tiempo restante

El servidor envía cuántos milisegundos le quedan al turno (`turnEndsInMs`), no una hora absoluta. Así el reloj no depende de que el móvil tenga la hora bien puesta.

### #033 Sesión de invitado por pestaña

El token de sesión se guarda en `sessionStorage`: cada pestaña es un jugador (útil para probar) y la partida sobrevive a recargar la página.
**Contrapartida:** cerrar la pestaña y abrir otra no recupera la partida. Si en la Fase 10 (enlace y QR en el móvil) resulta molesto, se puede pasar a `localStorage` con una sesión por dispositivo.

### #034 Antes de empezar, abandonar cierra la sala

Si alguien sale (o no vuelve a tiempo) mientras se espera rival o se eligen equipos, la sala pasa a `closed` sin resultado. Durante la partida, salir cuenta como abandono (GAME_RULES §10.3).

### ⚠️ DECISIÓN PENDIENTE #035: dónde y cuándo desplegar (enlace público)

**Objetivo del usuario:** compartir el enlace de una sala con amigos fuera de casa. Hoy solo funciona en la red local.

**Problema:** Vercel ejecuta funciones *serverless* de corta duración y no puede mantener conexiones WebSocket. Sirve para la web, pero **no para el servidor de juego**.

- **A. Vercel (web) + Render (servidor) + Supabase o Neon (PostgreSQL), todo en planes gratuitos.** Render mantiene el proceso Node con WebSockets. Contrapartida: en el plan gratuito el servidor se duerme sin tráfico y tarda alrededor de un minuto en despertar.
- **B. Vercel + Railway o Fly.io.** No se duerme, pero normalmente pide tarjeta o un pago pequeño mensual.
- **C. Todo en un solo servicio (Render sirve también la web).** Un despliegue menos, sin CDN de Vercel.

**Recomendación: A**, y **adelantar el despliegue antes del 2 vs 2**: el 1 vs 1 online ya funciona y compartir el enlace es el objetivo. Cambios de código necesarios: URL del servidor configurable en la web (`VITE_GAME_SERVER_URL`), CORS con el dominio de Vercel y un `Dockerfile` o comando de arranque para el servidor. Las cuentas de Vercel, Render y la base de datos las crea el usuario.

### ✅ #035 aceptada: opción A, desplegando antes del 2 vs 2 (2026-10-28)

Vercel (web) + Render (servidor) + Neon (PostgreSQL, opcional al principio). Para la base de datos se elige **Neon** en lugar de Supabase: su conexión directa funciona con el driver `pg` y `sslmode=require` sin configurar certificados, y Render (plan gratuito, solo IPv4) llega a ella sin *pooler*. Guía en [DEPLOY.md](DEPLOY.md). El despliegue completo de producción (entornos, observabilidad, copias de seguridad) sigue en la Fase 14.

### #036 Almacén en memoria en Render (2026-10-28)

El primer despliegue en Render falló por memoria: PGlite ocupa unos 530 MB y el plan gratuito da 512 MB. Sin `DATABASE_URL`, Render usa ahora un almacén en memoria (`DB_DRIVER=memory`, ~126 MB el servidor completo). PGlite sigue siendo lo predeterminado en desarrollo y tests. Al añadir Neon (`DATABASE_URL`), el servidor pasa solo a PostgreSQL.

## Fase 9 · 2 vs 2 (2026-10-29)

### #037 Asientos, cambio de equipo y marcadores rápidos

- **Asientos:** por orden de llegada, alternando equipos (A1, B1, A2, B2). Mientras se espera, cada jugador puede pasarse a un asiento libre del otro equipo, para que los amigos elijan con quién jugar. Al empezar la elección de equipos los asientos quedan fijos.
- **Animales:** cada jugador elige 2, distintos de los de su compañero. La web guarda esta selección aparte del equipo de 4 del 1 vs 1 y bloquea en pantalla los animales que el compañero ya confirmó. La validación definitiva es del motor.
- **Marcadores:** «¡Bien jugado!», «¡Cuidado!», «Guarda tu {carta}», «Usa tu {carta}» y «Ataca en {hábitat}». Se descarta «Yo defiendo» del borrador de GAME_RULES: el defensor lo designa el orden de turnos. Solo llegan al equipo de quien los envía, como mucho uno por segundo por jugador (🔒 límite básico contra el abuso).
- **Pantalla:** tiras de cada rival y del compañero con su apodo; el texto de espera distingue «Tu compañero X elige…» de los rivales; el resumen final cuenta el daño por equipo.

**Revisable:** elegir asiento concreto (no solo «cambiar de equipo»), señales durante la elección de equipo y la IA en 2 vs 2 contra la máquina (hoy el 2 vs 2 es solo online).

## Fase 10 · Enlace y QR (2026-10-29)

### #038 QR local, compartir y caducidad de salas

- **QR generado en el navegador** con `uqr` 0.1.3 (MIT, sin dependencias): el enlace de la sala no se envía a ningún servicio de terceros. Se dibuja como un SVG oscuro sobre blanco también en el tema oscuro, con corrección de errores M para tolerar reflejos de pantalla. Se descartó `qrcode` por arrastrar dependencias de línea de comandos.
- **Compartir:** botón nativo (`navigator.share`) cuando el dispositivo lo ofrece (celulares); siempre queda «Copiar enlace».
- **Vista previa** al abrir `/sala/:código`: modo, jugadores y si hay sitio, o «la sala ya no existe». Avisa de que el servidor gratuito puede tardar un minuto en despertar.
- **Caducidad:** una sala sin llenar se cierra a los 30 minutos y la elección de equipos tiene 3 minutos. Antes una sala podía quedar abierta para siempre (🔒 pendiente de ARCHITECTURE §10, ya resuelto). La sala dice por qué se cerró.
- **Desarrollo:** si el enlace apunta a `localhost`, la sala avisa de que el QR no servirá en un celular; `VITE_PUBLIC_APP_URL` permite apuntarlo a la IP de la red local.

**Revisable:** los tiempos (30 min y 3 min) y si al agotarse la elección de equipo debería elegir la IA en lugar de cerrar la sala.

## Fase 10b · Rediseño visual y 20 animales (2026-10-29)

### ✅ #039 Prioridades del rediseño (elegidas por el usuario)

El usuario pidió una mejora completa de diseño, animación, efectos, selección de cartas e imágenes; hábitats representativos en lugar de iconos; más animales; y fotos nítidas en el celular. La QA (Fase 11) se pospone.

- **Hábitats con fotos reales** con licencia abierta (cielo, océano, sabana, selva), curadas igual que las de los animales. Se descartan las ilustraciones propias para mantener la identidad de "animales reales".
- **20 animales** (hoy 11): León, Gorila, Jaguar, Orca, Halcón peregrino, Hipopótamo, Pitón, Oso polar y Búho real. Requiere perfiles nuevos, fotos, datos y una versión de balance 0.3.0 medida con simulación.
- **Orden:** primero lo visual y después los animales. Cada bloque se publica al terminarlo.

**Causa de las fotos borrosas en el celular (diagnóstico):** la escena de combate se dibujaba a 1 píxel por píxel CSS (los celulares tienen 2–3) y las cartas usaban siempre la miniatura de 500 px recortada a formato vertical.

### #040 Bloque 2: cartas y selección sin librerías de animación

- **Animaciones con CSS y funciones nativas**, sin añadir dependencias (se descartó Framer Motion): transiciones, `@keyframes` y variables CSS. Todas respetan "reducir movimiento" (ajuste de la app o del sistema).
- **Carta de animal** al estilo de un juego de cartas: foto vertical a sangre, nombre encima, picos y afinidades en el pie. Bajo el ratón se inclina en 3D con un brillo que lo sigue (`ui/tilt.ts` escribe variables CSS sin volver a renderizar React); en pantallas táctiles responde a la pulsación. Al elegirla se eleva, recibe el zarpazo y el número de puesto.
- **Ranuras del equipo:** el animal entra con un rebote y el siguiente hueco libre late.
- **Ataque y defensa:** cartas con foto, valor y barra de vida (`CardChoice`); los atributos muestran una barra proporcional al valor de tu carta en el hábitat elegido; la defensa muestra la foto del hábitat donde te atacan.
- **Transición entre pantallas:** fundido y deslizamiento al entrar. Se descartó la opción `viewTransition` de React Router 8 porque está marcada como obsoleta.

### #041 Bloque 3: coreografía del duelo

La escena de combate (Phaser) se rehízo como una secuencia de unos 3 segundos, con los tiempos en una tabla (`T` en `DuelScene.ts`) para ajustar el ritmo sin tocar la lógica:

1. Fondo con la foto del hábitat del duelo (oscurecida, con zoom lento) y titular.
2. Las cartas entran boca abajo y se voltean: primero la atacante, después la defensora.
3. Los valores cuentan hasta su cifra y aparece el VS.
4. Choque: la carta ganadora embiste; en el impacto, destello, sacudida, chispas y esquirlas (partículas), zarpazo sobre la carta golpeada, retroceso y foto en rojo. En empate chocan en el centro.
5. Resultado: la vitalidad baja dejando un rastro blanco, el daño salta y flota, la ganadora brilla; la eliminada se apaga, cae y recibe el sello.

Con "reducir movimiento" (o al redimensionar) se dibuja directamente el estado final. Phaser sigue sin calcular nada: todo valor llega en la presentación. También se corrigió el desglose que se salía de la carta (ahora ocupa hasta dos líneas) y el nombre largo se reduce para caber.

### #042 Bloque 4: 20 animales y balance 0.3.0

- **9 animales nuevos** (León, Gorila, Jaguar, Orca, Halcón peregrino, Hipopótamo, Pitón reticulada, Oso polar y Búho real) diseñados con el mismo presupuesto que los originales (BALANCE §2). Por primera vez hay animales **nativos de Árboles** (Gorila, Jaguar y Pitón).
- **Cada versión de balance tiene su propio roster:** 0.1.0 y 0.2.0 siguen con sus 11 animales y son reproducibles; la versión vigente debe incluir a todos. Se relajó la validación de `@atacknimal/content` en ese sentido.
- **Cobertura escalada:** "2–3 especialistas (≥85) por atributo" era imposible con 20 animales (unos 44 picos para 24 huecos); en 0.3.0 es **4–6**.
- **Ventaja defensiva +6** (era +5): con 20 animales la ventaja del primer jugador subió a ~55 %; +6 la baja a ~54 %. Subir a +7 no aportó nada más.
- **Ajustes tras simular:** Halcón (demasiado fuerte: sin hábitat hostil y velocidad 100 imbatible en Aire → Agua hostil, Árboles neutral, velocidad 96), León (débil → más agilidad, velocidad y percepción, Agua neutral) y Oso polar (débil → nativo del Agua, como mamífero marino).
- **Fotos** elegidas a mano entre las candidatas del curador (ASSETS §9), en estado `proposed` hasta la aprobación del usuario.

## Fase 10c · Juego más vivo y más estratégico (2026-10-30)

### ✅ #043 Peticiones del usuario y decisiones

El usuario pidió: una portada que parezca un juego, con más movimiento y la firma "by alejostone"; una sala con QR mejor centrada y animada; efectos más elaborados en cartas, salas y partidas; al menos 6 animales por hábitat; y animales **especializados** ("fuertes en algo, como una ardilla en percepción y agilidad"), porque un juego donde todo está igualado pierde interés.

- **Animales:** mínimo 6 por hábitat → 26 en total. Nuevos de Aire: Murciélago, Cóndor andino y Colibrí; de Árboles: Ardilla, Orangután y Perezoso. No se quita ninguno.
- **Estrategia:** especialistas marcados. Cada animal con 2 picos de 95–100 y valles profundos (10–25), con la misma suma total para que sigan siendo justos; el hábitat pesa más (nativo +15, hostil −15). La justicia se sigue midiendo con simulación (victorias por animal), no igualando atributos.
- **Animación:** Motion (antes Framer Motion, MIT, v14.3.0) para la interfaz React; Phaser para el combate. Se descartaron GSAP (más pesado y menos integrado con React) y tsParticles (carga extra en celulares modestos).
- **Orden:** A) portada, B) sala y QR, C) efectos en cartas y partidas, D) animales y balance 0.4.0. Cada bloque se publica al terminarlo.

### ✅ #044 Bloque D: 26 animales y balance 0.4.0 "especialistas marcados"

- **6 animales nuevos:** Murciélago (zorro volador, *Pteropus giganteus*), Cóndor andino, Colibrí (de Anna), Ardilla (roja), Orangután y Perezoso (de tres dedos). Ahora hay **6 nativos en Aire y 7 en Árboles** (el Búho real pasa a nativo de Árboles: caza y anida en el bosque).
- **Suma común 480 (antes 560).** Con la suma de 560 y "2 picos de 95–100 + 2 valles de 10–25", los otros 4 atributos quedaban obligatoriamente en ~82: todos los animales serían iguales fuera de sus picos. Se mantiene lo que pidió el usuario (**la misma suma para todos**) pero en 480 ± 10, para que los valles sean profundos de verdad y los atributos intermedios varíen (26–85).
- **Presupuesto 0.4.0:** exactamente 2 picos (≥ 95), al menos 2 valles (≤ 25), franja 86–94 prohibida (un pico se distingue a simple vista), 5–8 especialistas por atributo y como mucho dos 100 por atributo.
- **Hábitat ±15** (nativo +15, adaptado +6, hostil −15), como pidió el usuario.
- **Ventaja defensiva +18 (era +6).** Con picos tan marcados el atacante ganaba el 94 % de los duelos y el primer jugador el **62,5 %**: la partida era una carrera. El experimento `packages/sim/reports/experiments/044.md` probó +6/+12/+18/+24 con hábitat ±15 y ±10; **+18 con ±15** deja al primer jugador en ~53 % (en 0.3.0 era 54 %) sin alargar las partidas (≈24 duelos, 1 % llegan al límite). +24 lo bajaba más pero multiplicaba las partidas que llegan al límite.
- **Ajustes tras simular** (3 rondas de 30 000 partidas): los especialistas en **Percepción** salían débiles (8 picos: casi siempre hay quien la defienda) y los de **Defensa/Resistencia**, fuertes. Orca cambia Percepción por **Velocidad**; Orangután, por **Resistencia**; Búho real cambia su valle de Defensa a Fuerza; se retocan hábitats (Pingüino neutral en Tierra, Pitón neutral en Agua y Tierra, Perezoso neutral en Agua, Cóndor adaptado a Tierra y neutral en Agua, Orangután adaptado a Tierra, Lobo adaptado a Árboles, León adaptado a Árboles, Búho adaptado a Tierra, Murciélago neutral en Agua) y algunos picos.
- **Fotos:** se descartó un dibujo a lápiz propuesto para el Perezoso; Ardilla y Colibrí, cambiadas por fotos más nítidas (ASSETS §10). Aprobadas el 2026-12-10 junto con las demás fotos nuevas.
- **Limitación conocida:** el indicador "presente en los 20 mejores equipos" no es fiable con 26 animales (14 950 equipos, unas 4 partidas por equipo en la muestra): muchos equipos empatan al 100 % y el orden decide la lista. Pendiente de corregir en la herramienta de simulación (Fase 12).

## Fase 11 · QA (2026-12-10)

### #045 Pruebas de extremo a extremo con Playwright

- **Qué se prueba:** la web compilada (`vite preview`) y el servidor de juego reales, jugados como una persona en el navegador. Paquete nuevo `apps/e2e` (Playwright 1.64.1 y axe-core 4.14.0); se ejecuta con `npm run test:e2e` y en la CI (trabajo `e2e`, que sube el informe si falla).
- **Qué cubre (26 pruebas, 51 ejecuciones entre los 3 dispositivos):**
  - navegación, colección (26 animales, buscador), fichas, ajustes, créditos y páginas inexistentes;
  - partidas completas contra la IA Fácil y Difícil, "Jugar otra vez", abandonar y los límites del equipo;
  - salas online 1 vs 1 y 2 vs 2 con 2 y 4 navegadores: código, QR, vista previa del enlace, duelos reales y abandono;
  - errores al unirse: sala inexistente, código corto, sala llena y apodo vacío; la sala se cierra si el anfitrión se va;
  - red: recargar en mitad de la partida, salir de la página y volver, y perder por no volver a tiempo;
  - animaciones completas (Phaser) y accesibilidad WCAG 2.1 AA (problemas graves o críticos) en 9 pantallas.
- **Dispositivos:** escritorio (Chrome), Android (Pixel 7) e iPhone 13 (WebKit). En los celulares se omite lo que necesita varios navegadores y las animaciones completas: sin GPU, dibujar a 3× píxeles es tan lento que el duelo no acaba a tiempo.
- **Cada prueba falla si hay errores en la consola del navegador**, salvo los esperados: el 404 de una sala inexistente y la conexión cortada en las pruebas de red.
- **Las partidas online terminan abandonando** tras unos duelos reales. Las partidas completas con 4 clientes ya las juega `apps/server/src/server.test.ts`, y en el navegador tardaban más de 4 minutos.
- **El servidor de pruebas** usa almacenamiento en memoria, el puerto 3101 y 6 s de margen de reconexión (en producción, 60 s).
- **Descartado:** probar contra producción (Vercel/Render) en cada cambio. Dependería del servidor gratuito dormido y crearía salas reales.

### #046 Cinco fallos encontrados por las pruebas (corregidos)

1. **Abandonar durante un duelo no llevaba al final:** se quedaba en el resultado del duelo y había que pulsar "Ver resultado". Ahora va directo a la derrota (`matchStore.concede`, con test unitario).
2. **La escena de combate dibujaba sin parar:** con el duelo ya resuelto (una imagen fija) seguía a 60 fps. Sin GPU ocupaba un núcleo entero (medido: 1,03 s de CPU por segundo → 0,001), y en un celular gasta batería. Ahora el bucle de Phaser se duerme cuando no queda nada en movimiento y despierta con un duelo nuevo o al cambiar de tamaño. El brillo del ganador late 3 veces en lugar de para siempre.
3. **Fotos bloqueadas en el combate en celulares (CORS):** el `<img>` pedía la foto grande sin CORS; Phaser pedía después la misma URL con CORS y el navegador reutilizaba la copia sin permiso. Pasaba con el Colibrí y otras fotos de iNaturalist. Ahora todas las fotos se piden en modo CORS (`photoSet`); Wikimedia e iNaturalist lo permiten.
4. **Accesibilidad (WCAG 2.5.3 y 1.4.3):** las cartas de selección y de ataque/defensa tenían un nombre para lectores de pantalla distinto del texto visible, lo que confunde al control por voz. Ahora el nombre sale del contenido y la foto de la carta es decorativa. La afinidad "Hostil" de la ficha no tenía contraste suficiente: ahora se apaga el fondo y no el texto.
5. **"Continuar" no se destacaba nunca si la pantalla cambiaba de tamaño durante la animación del duelo** (una foto que termina de cargar, una barra de desplazamiento, girar el celular). La escena redibujaba el estado final pero perdía el aviso de que había terminado. Ahora lo repite al redibujar, y no redibuja mientras aún carga las fotos.

**Equipo de desarrollo:** este PC tiene una NVIDIA GeForce 210 (2009) y 8 GB de RAM. Basta para la web 2D, pero las pruebas con muchos navegadores a la vez van lentas y no sirve para motores 3D (la versión 3D está pendiente de decidir).

## Fase 12 · Balance (2026-12-10)

### ✅ #047 Habilidades de los animales: ninguna por ahora (opción A)

Las habilidades están desactivadas desde 0.1.0 (#010) para medir primero el balance base, que ya está casi en rango (0.4.0, BALANCE §16). El motor tiene el hueco previsto (`abilityModifier`), pero el sistema no está construido. Hay 6 candidatas aprobadas (GAME_RULES §15): Rinoceronte, Lobo, Cocodrilo, Elefante, Pingüino y Águila real. Los otros 20 animales no tienen ninguna.

- **A. Sin habilidades por ahora.** La Fase 12 se dedica a ajustar el balance base y la herramienta de medición. Es lo más simple y el juego ya se entiende bien, pero los animales se diferencian solo por sus números y hábitats.
- **B. Solo las 6 candidatas aprobadas**, una a una y con simulación antes y después (máximo +3 puntos de win rate cada una, BALANCE §6). Requiere construir el sistema de habilidades guiado por datos y mostrarlas en la carta y en el combate. Inconveniente: 6 animales con habilidad y 20 sin ella. Además, dos candidatas (Cocodrilo "+10 al defender en Agua" y Pingüino "−25 % de daño en Agua") son bonificaciones por hábitat, justo el tipo que §6 pide evitar; habría que rediseñarlas.
- **C. Una habilidad para cada uno de los 26 animales.** Da más variedad y personalidad, pero hay que diseñar 20 habilidades nuevas y equilibrar 26 una a una: es la opción más larga (varias semanas de simulación en este PC) y la que más complica explicar las reglas.

**Decidido (2026-12-10): A ahora y C como fase propia más adelante**, según la recomendación (el usuario: "lo que mejor siga para pulir el juego"). El balance base aún tiene alertas por cerrar (primer jugador 52,6 %, Pitón 55,6 %, Búho real 44,2 %, duración 24,3), y las habilidades lo moverían todo. Con 6 habilidades sueltas el juego quedaría desigual. Es mejor cerrar bien el balance base y después diseñar las habilidades de los 26 a la vez, con reglas comunes.

### Plan de la Fase 12 (no depende de #047)

1. **Herramienta:** "los 20 mejores equipos" exigirá un mínimo de partidas por equipo (hoy no es fiable con 14 950 equipos). Informes por atributo y por hábitat junto al de animales.
2. **Medir también con la IA Difícil**, además de la Normal (`greedy`).
3. **Cerrar las alertas de 0.4.0:** primer jugador ≤ 52 % (probando las compensaciones de BALANCE §7.3 una a una), Pitón, Búho real y la duración media. Resultado: balance 0.5.0 con su informe.

### ✅ #048 Balance 0.5.0: compensar a quien no empieza y acortar la partida

- **Problema:** en 0.4.0 quien empezaba ganaba el 52,6 % con la IA Normal y el 53,8 % con la Difícil (objetivo 48–52 %), y las partidas duraban 24,3–24,9 duelos (objetivo 16–24).
- **Opciones medidas** (experimento `048`, IA Difícil): ventaja extra del defensor en el primer duelo (+8/+16/+24), o vitalidad extra para el equipo que no empieza (+5/+10/+15). Las dos son reglas nuevas del motor (`openingDefenderBonus` y `secondTeamHpBonus`), con valor 0 en las versiones anteriores.
- **Elegido:** **+8 en el primer duelo**: es fácil de explicar y el juego ya lo enseña en el desglose ("+26 defensa"). La vitalidad extra compensaba demasiado incluso con +5. Para la duración, **daño 22–50** (antes 20–45).
- **Retoques de perfil:** Lobo (Ataque y Velocidad 68), Búho real (Agilidad 77, Resistencia 65) y Pitón (Ataque 65, Resistencia 70).
- **Resultado:** ninguna alerta con la IA Normal ni con la Difícil en 100 000 partidas cada una (BALANCE §17). Las partidas ya guardadas conservan su versión: 0.4.0 sigue disponible para reproducirlas.
- **Herramienta:** la lista de "los 20 mejores equipos" exige 10 partidas por equipo y ordena por el límite inferior de Wilson. Los experimentos pueden elegir la IA que juega (`policy`).

## Fase 13 · Seguridad (2026-12-10)

### Revisión inicial (lista de ARCHITECTURE §10)

| # | Hallazgo | Riesgo | Arreglo propuesto |
|---|---|---|---|
| S1 | Librerías del servidor con fallos conocidos: `engine.io`, `ws` y `socket.io-adapter` permiten tumbar el servidor agotando su memoria (avisos altos de `npm audit`) | **Alto** | Actualizar (`npm audit fix`, sin cambios incompatibles). La CI fallará si vuelve a haber avisos altos en producción |
| S2 | Cada conexión sin token crea una sesión que **nunca se borra**: miles de conexiones llenan los 512 MB del servidor gratuito | **Alto** | Borrar la sesión cuando no tiene conexiones ni sala, tras el margen de reconexión |
| S3 | **Sin límites por cliente:** conexiones, salas creadas (cada conexión nueva puede crear una sala que vive 30 min), mensajes por segundo y consultas `/api/rooms/:code` (permitiría buscar salas a ciegas) | **Alto** | Límites por IP y por conexión (cubo de fichas), con la IP real detrás del proxy de Render. Quien abuse recibe `RATE_LIMITED` y, si insiste, se le desconecta |
| S4 | La web no envía cabeceras de seguridad: sin CSP, se puede incrustar en otra página (*clickjacking*), sin `nosniff` ni `Referrer-Policy` | Medio | Cabeceras en `vercel.json`: CSP que solo permite el servidor de juego y las fotos de Wikimedia e iNaturalist, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| S5 | El WebSocket no comprueba el origen (el CORS de Socket.IO solo cubre el sondeo HTTP) | Bajo (el token va en la sesión de la pestaña, no en cookies) | Rechazar orígenes que no estén en `CORS_ORIGIN` (`allowRequest`) |
| S6 | Los tokens de invitado no caducan | Bajo | Caducan con S2; son aleatorios de 122 bits, no hace falta firmarlos mientras vivan en memoria |
| S7 | Apodos: ya limitados a letras, números, espacios, `.`, `_` y `-` (máx. 20) y React escapa todo el texto | Bajo | Normalizar (NFC, espacios repetidos) |
| S8 | Base de datos (Neon): la cadena de conexión de producción se mostró en una conversación anterior; nunca estuvo en el repositorio (comprobado en todo el historial) | Medio | **Acción del usuario:** cambiar la contraseña en Neon y actualizar `DATABASE_URL` en Render. Opcional: un rol con solo los permisos de las 2 tablas del juego |
| S9 | Librerías de desarrollo con avisos (`cross-spawn` en Windows, `minimatch`) | Bajo (no llegan a producción) | `npm audit fix` |
| S10 | Anti-trampas: el servidor ya decide todo, las vistas van redactadas y las acciones son idempotentes | — | Contar los mensajes rechazados por sesión y desconectar a quien insista (junto con S3) |

### ✅ #049 Cuentas de usuario: solo invitados (opción A)

ARCHITECTURE §10 preveía "autenticación real". Hoy se juega como invitado con un apodo, sin datos personales.

- **A. Seguir solo con invitados** y proteger el servidor con límites (S2–S3). No se guarda ningún dato personal: nada que filtrar, sin contraseñas ni correos, y apto para menores sin consentimiento parental.
- **B. Cuentas opcionales** (correo o Google) para guardar historial y estadísticas. Exige política de privacidad, recuperación de contraseña, protección de datos (y de menores) y un proveedor de identidad. Es mucho trabajo y hoy no hay ninguna función que lo necesite.

**Decidido (2026-12-10): A**, como se recomendó. Si más adelante hay ranking o progreso guardado, se reabre como fase propia.

### ✅ #050 Arreglos de seguridad de la Fase 13

Todos los hallazgos de la tabla anterior quedan resueltos salvo S8, que depende del usuario:

- **S1 y S9:** `npm audit` sin avisos. `ws` se fuerza a ^8.23.2 con `overrides`, porque `engine.io-client` fijaba una versión con fallo, aunque el navegador no la usa. eslint y typescript-eslint, actualizados. La CI ejecuta `npm audit --omit=dev --audit-level=high`.
- **S2, S3, S5, S6 y S10:** límites, limpieza de sesiones y comprobación de origen en el servidor (ARCHITECTURE §10), con 7 pruebas nuevas.
  - **Por qué la IP se lee de `cf-connecting-ip`:** Render pasa por Cloudflare, y sin cabecera todas las conexiones parecerían venir del proxy.
  - **Si falta la cabecera, los límites por IP no se aplican** (en lugar de bloquear a todos a la vez), porque los límites globales y por conexión ya protegen la memoria.
- **S4:** cabeceras de seguridad en `vercel.json`. La vista previa local las envía también, y las 51 pruebas e2e pasan con ellas: la CSP no bloquea fotos, Phaser ni el servidor de juego.
- **S7:** apodos normalizados (NFC, sin espacios repetidos) y prueba de que los caracteres invisibles se rechazan.
- **S8:** pasos para cambiar la contraseña de Neon en DEPLOY.md. Pendiente de que el usuario lo haga: es una credencial y no se maneja desde aquí.
