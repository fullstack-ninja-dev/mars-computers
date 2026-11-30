"use client";

import Link from "next/link";
import { ChevronDown, ChevronRight, Menu, Search, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { categories } from "@/lib/catalogue";

type Panel = "components" | "peripherals" | "search" | null;

export function SiteHeader() {
  const [panel, setPanel] = useState<Panel>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (panel === "search") searchInput.current?.focus();
  }, [panel]);

  const close = () => {
    setPanel(null);
    setMobileOpen(false);
  };

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setPanel(null);
        setMobileOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !root.current?.contains(document.activeElement)) return;
      const isMobile = window.matchMedia("(max-width: 1100px)").matches;
      const trigger = opener.current;
      setPanel(null);
      setMobileOpen(false);
      if (isMobile && trigger?.classList.contains("site-nav-trigger")) {
        mobileTrigger.current?.focus();
      } else {
        trigger?.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        setPanel(null);
        setMobileOpen(false);
      }
    };
    const media = window.matchMedia("(max-width: 1100px)");
    const onBreakpoint = () => {
      setPanel(null);
      setMobileOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    const header = root.current;
    header?.addEventListener("click", onClick);
    media.addEventListener("change", onBreakpoint);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      header?.removeEventListener("click", onClick);
      media.removeEventListener("change", onBreakpoint);
    };
  }, []);

  // A route-keyed wrapper below also resets navigation if a route changes externally.
  const toggle = (next: Exclude<Panel, null>, button: HTMLButtonElement) => {
    opener.current = button;
    setPanel(current => current === next ? null : next);
    if (next === "search") setMobileOpen(false);
  };

  const group = (id: "components" | "peripherals", label: string, items: readonly string[]) => (
    <div className="site-nav-group">
      <button type="button" className="site-nav-trigger"
        aria-expanded={panel === id} aria-controls={`site-${id}-panel`}
        onClick={event => toggle(id, event.currentTarget)}>
        {label}<ChevronDown size={16} aria-hidden="true" className={panel === id ? "site-chevron rotated" : "site-chevron"} />
      </button>
      <div id={`site-${id}-panel`} className="site-category-panel" hidden={panel !== id}>
        {items.map(category => <Link key={category}
          href={`/catalogue?category=${encodeURIComponent(category)}`}>{category}<ChevronRight size={16} aria-hidden="true" /></Link>)}
      </div>
    </div>
  );

  return (
    <header className="site-header" ref={root}>
      <div className="site-header-inner">
        <Link className="site-logo" href="/" aria-label="Mars Computers home">MARS{" "}<span>COMPUTERS</span></Link>
        <div className="site-header-actions">
          <button type="button" className="site-icon-button"
            aria-label={panel === "search" ? "Close search" : "Open search"}
            aria-expanded={panel === "search"} aria-controls="site-search-panel"
            onClick={event => toggle("search", event.currentTarget)}>
            <Search size={22} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <Link className="site-icon-button" href="/dealer/login" aria-label="Dealer account login">
            <UserRound size={22} strokeWidth={1.8} aria-hidden="true" />
          </Link>
          <button ref={mobileTrigger} type="button" className="site-icon-button site-mobile-toggle"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen} aria-controls="site-navigation"
            onClick={event => {
              opener.current = event.currentTarget;
              setMobileOpen(current => !current);
              setPanel(null);
            }}>
            {mobileOpen ? <X size={24} strokeWidth={1.8} aria-hidden="true" /> : <Menu size={24} strokeWidth={1.8} aria-hidden="true" />}
          </button>
        </div>
        <nav id="site-navigation" className={`site-navigation${mobileOpen ? " is-open" : ""}`} aria-label="Main navigation">
          {group("components", "PC COMPONENTS", categories.slice(0, 8))}
          {group("peripherals", "PC PERIPHERALS", categories.slice(8))}
          <Link className="site-nav-link" href="/catalogue">ALL PRODUCTS</Link>
          <Link className="site-nav-link" href="/#brands-heading">BRANDS</Link>
          <Link className="site-nav-link" href="/dealer/login">DEALER ACCESS</Link>
        </nav>
        <div id="site-search-panel" className="site-search-panel" hidden={panel !== "search"}>
          <form action="/catalogue" role="search" onSubmit={close}>
            <label htmlFor="site-query">Search the catalogue</label>
            <div className="site-search-fields">

              <input ref={searchInput} id="site-query" name="q" type="search" maxLength={120} placeholder="Product name or model…" required />
              <button type="submit">Search</button>
            </div>
          </form>
        </div>
      </div>
    </header>
  );
}

// Reset on external route navigation without effects setting state during render.
export function NavigationHeader() {
  const pathname = usePathname();
  return <SiteHeader key={pathname} />;
}