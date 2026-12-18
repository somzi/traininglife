import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";

// The whole app reads its saved state (sign-in, profile, logs) from the device's
// localStorage, so it renders in the browser only; the server sends the black shell.
function IndexRoute() {
  return (
    <ClientOnly fallback={<div className="min-h-screen bg-background" />}>
      <Index />
    </ClientOnly>
  );
}

export const Route = createFileRoute("/")({
  component: IndexRoute,
});
