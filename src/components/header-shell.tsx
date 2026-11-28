"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function HeaderShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const closeMenus = () => {
      root.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(menu => {
        menu.open = false;
      });
    };
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.contains(event.target)) closeMenus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const active = document.activeElement;
      const menu = active instanceof Element ? active.closest("details[open]") : null;
      closeMenus();
      menu?.querySelector<HTMLElement>("summary")?.focus();
    };
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("a")) {
        closeMenus();
        return;
      }
      const summary = event.target.closest("summary");
      if (!summary) return;
      root.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(menu => {
        if (menu !== summary.parentElement) menu.open = false;
      });
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    root.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      root.removeEventListener("click", onClick);
    };
  }, []);

  return <div ref={ref} className="reference-header-shell">{children}</div>;
}