import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { useLayoutEffect } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { routeTree } from "./routeTree.gen";
import "./styles/index.css";

function ErrorView() {
  useLayoutEffect(() => {
    document.documentElement.removeAttribute("data-scroll-area");
  }, []);
  return (
    <main>
      <h1>Couldn’t load skills</h1>
      <button onClick={() => location.reload()}>Try again</button>
    </main>
  );
}

const queryClient = new QueryClient();
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  defaultPreloadDelay: 50,
  defaultPreloadStaleTime: 0,
  defaultErrorComponent: ErrorView,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

await router.load();
flushSync(() => {
  createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
});
document.documentElement.toggleAttribute("data-app-ready", true);

const endpoint = import.meta.env.VITE_VITALS_ENDPOINT;
if (endpoint && Math.random() < 0.1) {
  void import("web-vitals/attribution").then(({ onCLS, onLCP, onINP }) => {
    const report = ({
      name,
      value,
      rating,
      attribution,
    }: import("web-vitals/attribution").MetricWithAttribution) => {
      const target = "interactionTarget" in attribution ? attribution.interactionTarget : undefined;
      navigator.sendBeacon(
        endpoint,
        JSON.stringify({
          name,
          value,
          rating,
          target,
          route: router.state.matches.at(-1)?.routeId,
          release: import.meta.env.VITE_RELEASE,
        }),
      );
    };
    onCLS(report);
    onLCP(report);
    onINP(report);
  });
}
