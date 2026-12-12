# Signal Auth

A sign-in and sign-up demo built with **Angular 22** and **Angular Signal Forms**. All form state, validation (sync, cross-field and async) and submission run on signals, and a live panel under each form shows those signals update as you type. The page opens with a strip-reveal intro and an animated WebGL "fractal glass" artwork.

There is no backend: a fake in-memory service stands in for the auth API.

| Demo account | Email | Password |
| --- | --- | --- |
| Sign in | `demo@angular.dev` | `Signals22` |
| Already taken (to try the async check) | `taken@angular.dev` | — |

## Getting started

Requires Node.js **22.22.3+** or **24.15+**.

```bash
npm install
npm start        # ng serve, at http://localhost:4200
npm run build    # production build into dist/
npm test         # unit tests with Vitest
```

## Project structure

The app follows Angular's `core` / `features` / `shared` layout:

```
src/
├── main.ts                     bootstraps App
├── styles.scss                 design tokens and form styles shared by both forms
└── app/
    ├── app.component.*         root shell: places the auth page and the first-load overlays
    ├── app.config.ts           application providers
    │
    ├── core/                   app-level pieces, used once
    │   ├── components/
    │   │   ├── intro-dialog/   first-visit popup explaining the demo
    │   │   └── page-reveal/    black strips that reveal the page on load
    │   ├── constants/
    │   └── services/
    │       └── intro-state.service.ts   tells others when the reveal has finished
    │
    ├── features/
    │   └── auth/               everything about signing in and signing up
    │       ├── auth-page/      the screen: tabs, forms, success state, artwork
    │       ├── components/
    │       │   ├── login-form/
    │       │   └── register-form/
    │       ├── constants/
    │       ├── models/         types for each component and the auth service
    │       ├── services/
    │       │   └── fake-auth.service.ts   in-memory stand-in for an auth API
    │       ├── utils/
    │       │   └── intro-animation.ts     form fade-in after the reveal
    │       └── validators/
    │           └── email-rules.ts         email rules shared by both forms
    │
    └── shared/                 reusable display parts with no app logic
        ├── components/
        │   ├── field-message/      error, pending and hint text under a field
        │   ├── password-toggle/    show/hide password button
        │   ├── shader-card/        WebGL artwork (+ fractal-glass.frag.ts shader)
        │   └── signal-inspector/   live readout of a form's signals
        ├── constants/
        └── utils/
            └── motion.ts           prefers-reduced-motion check
```

### Conventions

- **Where code goes.** `core/` holds things the app uses once at the top level. `features/` holds one folder per business area. `shared/` holds display parts that know nothing about the app; they get everything they need through inputs. `shared/` never imports from `core/` or `features/`.
- **One folder per component.** Each component has its own `name.component.ts`, `name.component.html` and, when it has styles, `name.component.scss`.
- **Constants and types.** Constants live in `constants/name.constants.ts` and types in `models/name.model.ts`, inside the area they belong to and named after the component or service that uses them.
- **Imports.** Use the `@core/*`, `@features/*` and `@shared/*` aliases (set in `tsconfig.json`) to import from another area, and relative paths within the same area.
- **Components** are standalone, use `OnPush` change detection, and use signal-based `input()`, `output()` and `model()`.

## Tech

Angular 22 with Signal Forms, GSAP for the intro animations, WebGL for the artwork, Sass, and Vitest with jsdom for tests.
