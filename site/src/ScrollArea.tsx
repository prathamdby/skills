import { useLayoutEffect, useRef, type ReactNode } from "react";

// Keep the document as the scrolling element. The indicator is a fixed sibling,
// so it never contributes to the scroll range or changes anchor navigation.
export function ScrollArea({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!CSS.supports("color", "color-mix(in srgb, currentColor, transparent)")) return;
    if (bar.current && thumb.current && document.scrollingElement === document.documentElement) {
      return attachScrollbar(bar.current, thumb.current);
    }
  }, []);

  return (
    <>
      {children}
      <div ref={bar} className="scroll-track" aria-hidden="true">
        <div ref={thumb} className="scroll-thumb" />
      </div>
    </>
  );
}

function attachScrollbar(track: HTMLDivElement, handle: HTMLDivElement) {
  const root = document.documentElement;
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new AbortController();
  const { signal } = listeners;
  // Before the first layout even a resize or focus event must wait to draw.
  let frame: number | undefined;
  let previous = 0;
  let length = 0;
  let hide = 0;
  let drag: { id: number; grip: number } | undefined;
  let pendingDrag: { grip: number; y: number } | undefined;
  let page: { from: number; to: number; start: number } | undefined;

  function schedule() {
    if (frame === 0) frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    const view = root.clientHeight;
    const height = root.scrollHeight;
    const range = height - view;
    const span = track.clientHeight;
    if (range <= 0 || !span) {
      track.removeAttribute("data-overflow");
      release();
      length = 0;
      pendingDrag = undefined;
      page = undefined;
      return;
    }

    const target = Math.min(span, Math.max(32, span * Math.min(0.4, view / height)));
    const dt = previous ? (now - previous) / 1000 : 1 / 60;
    previous = now;
    if (!length || reduced.matches || Math.abs(target - length) < 0.1) {
      length = target;
    } else {
      length = Math.min(span, length + (target - length) * (1 - Math.exp(-14 * dt)));
    }

    const travel = span - length;
    let top = root.scrollTop;
    if (pendingDrag && travel > 0) {
      // The transparent end borders extend the hit area to the viewport corners.
      const offset = pendingDrag.y - track.clientTop - pendingDrag.grip * length;
      pendingDrag = undefined;
      top = range * Math.max(0, Math.min(1, offset / travel));
      window.scrollTo({ top, behavior: "instant" });
    } else if (page) {
      const progress = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - page.start) / 260));
      top = page.from + (page.to - page.from) * (1 - (1 - progress) ** 3);
      window.scrollTo({ top, behavior: "instant" });
      if (progress === 1) page = undefined;
    }
    const position = travel * Math.min(1, Math.max(0, top / range));
    track.toggleAttribute("data-overflow", true);
    handle.style.height = `${length}px`;
    handle.style.transform = `translateY(${position}px)`;
    if (page || length !== target) schedule();
    else previous = 0;
  }

  function reveal() {
    if (!track.hasAttribute("data-overlay") || !track.hasAttribute("data-overflow")) return;
    track.toggleAttribute("data-scrolling", true);
    window.clearTimeout(hide);
    hide = window.setTimeout(() => track.removeAttribute("data-scrolling"), 800);
  }

  function cancelPage() {
    page = undefined;
  }

  function release() {
    if (!drag) return;
    const { id } = drag;
    drag = undefined;
    if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
    track.removeAttribute("data-dragging");
    reveal();
  }

  function measure(immediate = false) {
    const probe = document.createElement("div");
    probe.className = "scroll-probe";
    document.body.append(probe);
    const overlay = !mouse.matches || probe.offsetWidth === probe.clientWidth;
    probe.remove();
    track.toggleAttribute("data-overlay", overlay);
    if (!immediate) return schedule();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    draw(performance.now());
  }

  track.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      const rect = handle.getBoundingClientRect();
      const y = event.clientY;
      if (y >= rect.top && y <= rect.bottom) {
        track.setPointerCapture(event.pointerId);
        drag = { id: event.pointerId, grip: (y - rect.top) / rect.height };
        track.toggleAttribute("data-dragging", true);
      } else {
        const from = root.scrollTop;
        const delta = root.clientHeight * (y < rect.top ? -0.9 : 0.9);
        const to = Math.max(0, Math.min(root.scrollHeight - root.clientHeight, from + delta));
        page = { from, to, start: performance.now() };
        schedule();
      }
    },
    { signal },
  );
  track.addEventListener(
    "pointermove",
    (event) => {
      if (drag?.id !== event.pointerId) return;
      // A fast release can end capture before the next animation frame.
      pendingDrag = { grip: drag.grip, y: event.clientY };
      schedule();
    },
    { signal },
  );
  track.addEventListener("lostpointercapture", release, { signal });
  track.addEventListener("pointerleave", reveal, { signal });
  window.addEventListener("blur", release, { signal });
  window.addEventListener("pointerdown", cancelPage, { signal, capture: true });
  window.addEventListener("keydown", cancelPage, { signal });
  window.addEventListener("wheel", cancelPage, { signal, passive: true });
  window.addEventListener(
    "scroll",
    () => {
      if (!track.hasAttribute("data-overflow")) return;
      reveal();
      schedule();
    },
    { signal, passive: true },
  );
  window.addEventListener("resize", () => measure(), { signal });
  window.addEventListener("focus", () => measure(), { signal });
  mouse.addEventListener("change", () => measure(), { signal });
  reduced.addEventListener("change", schedule, { signal });
  // CSS switches both bars together in forced colors. The track collapses to
  // zero height there, so the same observer also handles restoring it.
  const observer = new ResizeObserver(() => {
    if (frame !== undefined) return schedule();
    // A queued frame can predate this layout. Let one fresh frame retire
    // the native gutter's hit target before draw enables the custom track.
    const layout = performance.now();
    frame = requestAnimationFrame(function activate(now) {
      if (now <= layout) {
        frame = requestAnimationFrame(activate);
        return;
      }
      frame = 0;
      measure();
    });
  });
  observer.observe(document.body);
  observer.observe(track);
  root.toggleAttribute("data-scroll-area", true);
  measure(true);
  return () => {
    listeners.abort();
    observer.disconnect();
    if (frame) cancelAnimationFrame(frame);
    window.clearTimeout(hide);
    root.removeAttribute("data-scroll-area");
  };
}
