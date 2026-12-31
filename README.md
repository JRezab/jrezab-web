# jrezab.cz

Source code of my personal website, [jrezab.cz](https://jrezab.cz/en). Nuxt 4, Nuxt UI, Czech and English.

The whole page is one dot display. As you scroll, the dots of one project rearrange into the next and the page takes on its colours. The carons in my name are bats from the game I am making. Point at them and they fly off.

## Run it

```bash
pnpm install
pnpm dev
```

Without the settings from `.env.example` the contact form runs in a test mode and only logs the message.

## Where things are

| Path | What |
|---|---|
| `app/stage/engine.ts` | the display: grid, drawing, dots flying between scenes |
| `app/stage/scenes/` | what the display shows in each section |
| `app/pages/index.vue` | sections and buttons |
| `app/assets/css/main.css` | colours of each scene |
| `i18n/locales/` | all texts |
| `server/api/kontakt.post.ts` | contact form, sent through Resend |
| `deploy/` | how it gets to my server (in Czech) |

With `prefers-reduced-motion` nothing moves and each scene has a single still frame.

Fonts: Handjet and Atkinson Hyperlegible Next, both under the OFL.
