# Dark Auth Template [link](https://adrianhafezicoder.github.io/login-form)

A dark-themed login and register template built with React, Vite and GSAP. It has a night-sky background with a glowing moon, twinkling stars, cypress trees and soft live rain, with a small glass card in the center.

## Features

- Dark theme only, with a purple and blue palette
- Background built from CSS, SVG and canvas (no images)
- Soft live rain drawn on a canvas, paused if the user prefers reduced motion
- Glass-style card that tilts away from the hovered corner (desktop only, disabled on mobile and tablet)
- Two forms in one card: Log in and Sign up, with a wavy GSAP transition between them
- Regex validation with inline error messages
- Fully responsive for mobile, tablet and laptop

## Tech stack

- [React](https://react.dev) + [Vite](https://vite.dev)
- [GSAP](https://gsap.com) for animations
- Plain CSS (no UI library)

## Getting started

```powershell
npm install
npm run dev
```

Then open the local URL shown in the terminal (usually `http://localhost:5173`).

To create a production build:

```powershell
npm run build
npm run preview
```

## Project structure

```
public/
  favicon.svg          Moon and cypress icon
src/
  AuthTemplate.jsx     Component: forms, validation, rain, tilt and wave animations
  AuthTemplate.css     All styles and responsive rules
  App.jsx              Renders <AuthTemplate />
  main.jsx             App entry point
```

## Validation rules

Defined in the `RX` object at the top of `AuthTemplate.jsx`:

| Field            | Rule                                                                            |
| ---------------- | ------------------------------------------------------------------------------- |
| Full name        | 3 to 30 letters (spaces allowed)                                                |
| Email            | Standard `name@domain.tld` format                                               |
| Password         | At least 8 characters with an uppercase letter, a lowercase letter and a number |
| Confirm password | Must match the password                                                         |

## Connecting your API

In `AuthTemplate.jsx`, find the `TODO` comment inside `onSubmit` and call your login or register request there. The form values are available in `vals`, and `mode` is either `"login"` or `"register"`.

## Customization

| What            | Where                                                                  |
| --------------- | ---------------------------------------------------------------------- |
| Colors          | CSS variables in `:root` at the top of `AuthTemplate.css`              |
| Rain amount     | The `220` limit in `init` inside the rain effect                       |
| Rain speed      | The `v` value in `spawn`                                               |
| Number of stars | The `length: 90` value in the `stars` array                            |
| Tilt strength   | The `16` multipliers in the `move` handler                             |
| Tilt breakpoint | The `min-width: 1024px` media query in the tilt effect                 |
| Tree positions  | The array of `[x, y, width, height, color]` entries in the `trees` SVG |

## Notes

- The font (Vazirmatn) is loaded from Google Fonts at the top of `AuthTemplate.css`. Replace it with any font you like.
- The Vite devtools toolbar seen in development is not part of the template and does not appear in production builds.
