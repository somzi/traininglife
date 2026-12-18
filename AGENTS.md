# Project rules

- The web app runs on TanStack Start (file routes in `src/routes/`, Tailwind v4 configured in `src/styles.css`). Why: the project was migrated from the Vite + React Router setup so a phone app can be added beside it.
- Screens that read saved state from the device's localStorage render inside `<ClientOnly>` in their route file. Why: the server has no localStorage, and rendering there would crash or mismatch on load.
- Existing code imports routing helpers from `@/lib/router-compat`; new code may use `@tanstack/react-router` directly. Why: the shim keeps the pre-migration call sites working unchanged.
