# mObywatel

A clickable prototype of a new mObywatel, Poland's government app, made for the [mObywatel Challenge](https://mobywatel.ai/). This is an independent concept and not the official mObywatel app. Every person and record in it is made up.

[Published prototype](https://metuan.github.io/mobywatel-challenge/)

![Anna’s wallet and the three demo scenes on desktop](docs/screenshots/wallet.png)

## Try the wallet

The prototype opens directly on **Dziś**. Select **Zacznij historię Anny** on desktop or **Demo → Zacznij historię** on mobile to start the 13-chapter story. Follow the blue **Kliknij tutaj** or **Dotknij tutaj** pointer. You can press the label itself or the highlighted control. Use **Zakończ przewodnik** to leave the guide and keep exploring. Refreshing the page clears the simulated actions.

![The guide pointing to Anna’s profile](docs/screenshots/story.png)

- **Pomóż tacie** opens two phones on desktop. On smaller screens switch between **Telefon Anny** and **Telefon taty**. Request, decline, grant or withdraw access to appointment dates. Open the family calendar to see the result. Both phones keep a record of each decision.
- **Zgłoś przeprowadzkę** lets Anna choose which offices receive the application. Include the vehicle registration office to try correcting a single submission. The wallet and **Sprawy** show the same progress.
- **Potwierdź wiek** previews exactly what the cinema will see and saves the result under **Historia**. The mobile shortcuts also open the city preview and activity history.

The demo uses fictional records and a shared in-memory state. The two phones run in a single browser tab. The **Jak to działa** panel explains the systems behind a screen and distinguishes existing services from proposed features.

The app starts in Polish. Choose Ukrainian or English under **Profil → Język aplikacji**, or open a link with `?lang=uk` or `?lang=en`. The presentation, chapter picker and **Jak to działa** stay in Polish.

![Stanisław reviewing Anna’s request for appointment access](docs/screenshots/family-consent.png)

[See the mobile wallet](docs/screenshots/wallet-mobile.png)

## Getting started

You need Node.js 22 (the version is pinned in `.nvmrc`).

```bash
npm ci
npm run dev        # dev server with hot reload
npm run build      # dist/index.html, one self-contained file
npm run preview    # serve the production build
```

The build is a single HTML file with the code, styles and Inter font files inlined. It runs on GitHub Pages, straight from disk, and without a server.

| Script                | What it does                                                        |
| --------------------- | ------------------------------------------------------------------- |
| `npm run typecheck`   | TypeScript in `strict` mode                                         |
| `npm run lint`        | ESLint for code and Stylelint for styles                            |
| `npm run format`      | Prettier                                                            |
| `npm test`            | unit tests (Vitest)                                                 |
| `npm run test:e2e`    | Playwright plays the whole story on desktop and phone sizes         |
| `npm run test:visual` | screenshots of all 85 screens, desktop and phone, against baselines |
| `npm run check`       | everything above except e2e and visual, plus a build                |

## Stack

- **React 19 and TypeScript** (`strict`), built by **Vite** into one self-contained HTML file.
- **Tailwind CSS 4** with component styles for the presentation and wallet. Classes sit on the element they style, and colours use theme names (`text-ink-2`, `bg-fill`, `bg-signal-blue`) mapped onto the design tokens in `src/styles/theme.css`.
- **shadcn/ui conventions** for the component library in `src/components/ui`: each component is a small file you own, styled with Tailwind, varied with `class-variance-authority`, merged with `cn()` (clsx + tailwind-merge), and marked with a `data-slot` attribute.
- **Radix primitives** under the interactive parts: the bottom sheet is a Radix Dialog (focus trap, Escape, labelled), switches are Radix Switch, and segmented controls are a Radix ToggleGroup.

| Component                                                             | What it is                                                             |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `Button`, `Actions`                                                   | pill buttons in six variants, and the stack or row they sit in         |
| `Pill`, `Chip`                                                        | inline buttons that size to their label                                |
| `Display`, `Title`, `Subtitle`, `Lead`, `Eyebrow`, `Muted`, `Caption` | the type scale                                                         |
| `Card`, `Badge`, `Note`                                               | surfaces, status badges, notes with an icon and a tone                 |
| `List`, `ListRow*`, `ListItem*`, `Field*`                             | grouped lists with hairline dividers, rows, and label and value fields |
| `Switch`, `Segmented`, `Sheet`                                        | the Radix-based controls                                               |

## Project structure

```
src/
  main.tsx             entry point: styles and mounting the app
  types.ts             AppState, Ctx (what every screen receives), sheets, toasts
  app/                 shell: App (the stage), chrome (top bar, tab bar, story bar, toast),
                       SheetHost, routes, gestures, Dynamic Island
    hooks/             navigation, story and coach marks, arrow keys, toasts, frame zoom
  components/ui/       the component library (shadcn/ui style)
  screens/             screens grouped by tab and topic
    today/ matters/ family/ safety/ docs/ profile/ trust/ money/ easy/ ...
  flows/               multi-step tasks: moving, new baby, doctor visit, letter, damage claim, signing
  story/               chapters and beats, optional guide, chapter picker, how-to answers
  tech/                content for the "how it works" panel
  ui/                  app-specific pieces: icons, illustrations, document card, controls, hooks
  lib/                 cn(), the styled() helper, browser helpers, shared-element transitions
  i18n/                the app's JSX runtime that translates text, the language switch state,
    strings/           Ukrainian and English for every Polish string on the app's screens
  styles/
    index.css          cascade layers: theme, base, components, utilities
    theme.css          Tailwind theme mapped onto the design tokens
    stage.css          desktop presentation, paired phones and responsive navigation
    wallet.css         wallet card, shortcuts, receipts and role switch
    fonts.css          local Inter subsets for Polish, English and Ukrainian
    00-tokens.css      design tokens: colour, type, elevation, motion
    global.css         what can't sit on an element: element defaults, keyframes, coach marks and tones
tests/
  unit/                story and route data consistency, search
  e2e/                 chapter playback, wallet decisions and screen checks
  visual/              pixel baselines for every screen
```

## How it works

- **Screens** are React components that receive a `Ctx`. They are built from the components in `src/components/ui` and Tailwind classes, with no inline styles except computed values such as a progress width.
- **Styles** use Tailwind utilities and the shared design tokens. `global.css` provides the base layer. Responsive presentation and wallet styles live in the components layer.
- **Routes** live in the URL hash (`#move-1`, `#alert-red`). `src/app/routes.tsx` maps 85 routes to screens, so any screen can be opened from a link.
- **State** (`AppState`) only records what the visitor has done so far: a fine paid, a form signed, an appointment booked. Every screen receives a `Ctx` with navigation, state and confirmation sheets.
- **The story** is plain data in `src/story/chapters.ts`: chapters (today versus the new app) and beats, each naming the element to tap. The same data drives the side panel, the phone's story bar, the coach marks and the e2e tests.
- **Languages**: screens are written in plain Polish JSX. The project's JSX runtime (`src/i18n/jsx-runtime.ts`) sends any element with words in it through a lookup keyed by the Polish text, so a missing translation falls back to Polish instead of a key. Keys can hold numbers (`Krok {0} z {1}`), named slots (`Cofnięto: {kto}`) and inline elements (`<0>`). A `LangContext` provider sets the language around the phone's screens; the story bar and "Jak to działa" set it back to Polish. The e2e test opens every screen in Ukrainian and English and fails on any Polish text left untranslated; `STORY_LANG=uk npm run test:e2e` also plays the whole story in Ukrainian.
- **Motion** respects `prefers-reduced-motion`, and every animation checks it first.

## Tests and CI

Every pull request runs through GitHub Actions: types, lint, formatting, unit tests, a build, an end-to-end test, and a screenshot test. The e2e test plays all 13 chapters at two screen sizes by tapping whatever the coach mark points at, and checks that each of the 85 screens renders without errors. The wallet tests cover keyboard navigation, the family approval flow, address corrections, sharing and payments. The screenshot test compares every screen on desktop and mobile with its baseline.

The baselines are rendered in Playwright's Linux image, so they only match a run in the same image. When a change is meant to move pixels, push a commit whose message contains `[update baselines]` (or run the "Update screenshot baselines" workflow), and the new screenshots are committed to the branch for review. To check a change locally, take your own baseline first: `VISUAL_SNAPSHOTS=.visual-local npm run test:visual -- -u`, make the change, then run the same command without `-u`.

When a change lands on `main`, `deploy.yml` builds the prototype and publishes it to GitHub Pages.

## Disclaimer

This is an independent concept made for the mObywatel Challenge. It is not affiliated with the Ministry of Digital Affairs or with the official mObywatel app. The people, addresses, numbers and documents in the prototype are fictional.
