# efímero

> *lo que escribís solo existe mientras estás presente*

Una sala compartida donde los mensajes flotan en el vacío y desaparecen para siempre cuando cerrás la pestaña.

## características

- **mensajes flotantes** — cada texto aparece en una posición aleatoria del espacio negro
- **color por usuario** — cada persona tiene su propio color fijo, como una firma invisible
- **envejecimiento** — los textos se achican y difuminan gradualmente con el tiempo
- **susurros** — mensajes que duran solo 8 segundos, más pequeños y tenues
- **@menciones fantasma** — escribile a alguien que no está, con su nombre tachado
- **resonar** — dos mensajes pueden acercarse y hacer sonar un acorde juntos
- **eco visual** — cada mensaje deja una mancha de color al aparecer y desaparecer
- **densidad atmosférica** — más mensajes = más niebla en el fondo
- **typing en tiempo real** — ves a otros escribir como fantasmas antes de publicar
- **contagio tipográfico** — las palabras más usadas en la sala flotan en tu editor
- **la sala escribe** — una vez por hora, un mensaje automático con las palabras del día
- **contador total** — cuántos mensajes se escribieron. Sin saber qué decían.
- **link privado** — generá un link para que alguien específico lea tu mensaje
- **modo noche** — la sala puede abrirse solo entre las 23:00 y las 05:00 (desactivado por defecto)
- **sonido etéreo** — cada publicación genera un acorde único derivado del color del usuario

## instalación

```bash
npm install
npm run dev
```

## deploy en vercel

1. Subí el proyecto a GitHub
2. Entrá a [vercel.com](https://vercel.com) y conectá tu repo
3. Vercel detecta Vite automáticamente — no hace falta configurar nada
4. Deploy

## configuración

En `src/App.jsx` podés cambiar:

```js
const NIGHT_MODE = false   // true para que la sala solo abra de noche (23-05hs)
const MSG_LIFETIME = 90    // segundos que dura un mensaje normal
const WHISPER_LIFETIME = 8 // segundos que dura un susurro
const MAX_CHARS = 77       // caracteres máximos por mensaje
```

## nota técnica

Los mensajes se sincronizan entre pestañas del mismo browser via `sessionStorage`. Para sincronización real entre usuarios distintos necesitás agregar un backend (WebSockets, Firebase, Supabase Realtime, etc.).
