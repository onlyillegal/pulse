"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { Heart, HeartPulse, LayoutGrid, NotebookPen, Settings, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Mark } from "@/components/brand/Mark"
import { Wordmark } from "@/components/brand/Wordmark"
import { dayLabel } from "@/lib/format"
import { haptic } from "@/lib/haptics"
import { parseDay, tabForPath, TAB_ROOT, type Tab } from "@/lib/url"
import { SheetTrigger } from "./SheetTrigger"
import { useTabNavigate } from "./AppNavigation"
import { useShellCalendar, useShellStatus } from "./ShellStatus"
import { DemoChip } from "./TopBar"

/** Apple Health-inspired navigation tabs mapped to Pulse routes. */
const TABS: { tab: Tab; label: string; icon: LucideIcon }[] = [
  { tab: "home", label: "Summary", icon: Heart },
  { tab: "health", label: "Health", icon: HeartPulse },
  { tab: "journal", label: "Journal", icon: NotebookPen },
  { tab: "more", label: "Browse", icon: LayoutGrid },
]
const ROOTS = new Set(Object.values(TAB_ROOT))

/**
 * Floating Liquid Glass material for chrome over scrolling content: capsule tab bar, tablet rail,
 * laptop sidebar, and floating orb button. Strong blur, boosted saturation, bright specular rim.
 */
export const GLASS =
  "bg-linear-to-b from-glass-top to-glass-bottom backdrop-blur-2xl backdrop-saturate-[2] shadow-glass ring-1 ring-glass-rim"
const PRESS = "transition-[color,scale] duration-150 ease-standard outline-none active:scale-[0.95] focus-visible:ring-3 focus-visible:ring-ring/50"
const ITEM_TONE = (active: boolean) => (active ? "text-foreground" : "text-muted-foreground hover:text-foreground-secondary")

/**
 * The active item's refracted glass lens: slides smoothly between tabs (180 ms).
 */
function Lens({ index, axis, className }: { index: number; axis: "x" | "y"; className: string }) {
  return (
    <span
      aria-hidden
      style={{ "--tab": index } as React.CSSProperties}
      className={cn(
        "pointer-events-none absolute bg-glass-lens shadow-thumb ring-1 ring-glass-rim transition-[translate,opacity] duration-200 ease-out-expo motion-reduce:transition-none",
        axis === "x" ? "translate-x-[calc(var(--tab)*100%)]" : "translate-y-[calc(var(--tab)*(100%+4px))]",
        index < 0 && "opacity-0",
        className
      )}
    />
  )
}

/** Phone tab bar: floating 64 px Liquid Glass capsule with four Apple Health-ordered destinations. */
function TabBar({ current }: { current: number }) {
  const go = useTabNavigate()
  return (
    <nav aria-label="Primary" onClick={() => haptic(6)} className={cn(GLASS, "relative h-[64px] min-w-0 flex-1 rounded-full p-1.5")}>
      <Lens index={current} axis="x" className="inset-y-1.5 left-1.5 w-[calc((100%-12px)/4)] rounded-full" />
      <ul className="relative grid h-full grid-cols-4">
        {TABS.map(({ tab, label, icon: Icon }, i) => (
          <li key={tab} className="min-w-0">
            <Link
              href={TAB_ROOT[tab]}
              onClick={(e) => go(TAB_ROOT[tab], e)}
              prefetch
              aria-current={i === current ? "page" : undefined}
              className={cn(PRESS, ITEM_TONE(i === current), "flex h-full flex-col items-center justify-center gap-0.5 rounded-full focus-visible:ring-inset")}
            >
              <Icon aria-hidden strokeWidth={i === current ? 2.1 : 1.7} className="size-[22px]" />
              <span className="text-[10px] leading-[12px] font-semibold tracking-[0.01em]">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Tablet rail, 88 px, floating (inferred, I2): the tab bar turned on its side. */
function Rail({ current, wide, pathname }: { current: number; wide: boolean; pathname: string }) {
  const go = useTabNavigate()
  return (
    <nav aria-label="Primary" className={cn(GLASS, "fixed top-[calc(var(--inset-top)+12px)] bottom-3 left-3 z-30 hidden w-[88px] flex-col items-center rounded-[28px] py-4 md:flex", !wide && "xl:hidden")}>
      <Link
        href="/"
        aria-label="Pulse home"
        className="mb-5 grid size-10 place-items-center rounded-full transition-[background-color,scale] duration-150 ease-standard outline-none hover:bg-foreground/8 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.96]"
      >
        <span aria-hidden>
          <Mark className="size-6" />
        </span>
      </Link>
      <ul className="relative flex flex-col gap-1">
        <Lens index={current} axis="y" className="inset-x-0 top-0 h-16 rounded-[20px]" />
        {TABS.map(({ tab, label, icon: Icon }, i) => (
          <li key={tab} className="relative">
            <Link
              href={TAB_ROOT[tab]}
              onClick={(e) => go(TAB_ROOT[tab], e)}
              prefetch // full prefetch: the tabs open from the client cache, no skeleton flash
              aria-current={i === current ? "page" : undefined}
              className={cn(PRESS, ITEM_TONE(i === current), "flex h-16 w-[72px] flex-col items-center justify-center gap-1 rounded-[20px]")}
            >
              <Icon aria-hidden strokeWidth={1.6} className="size-[26px]" />
              <span className="text-xs leading-4 font-semibold">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {/* The full sidebar carries Settings; where the rail stands alone (the coach, Settings) it keeps its own. */}
      {wide && (
        <>
          <div aria-hidden className="my-2 h-px w-12 bg-foreground/8" />
          <Link
            href="/settings"
            onClick={(e) => go("/settings", e)}
            prefetch
            aria-current={pathname.startsWith("/settings") ? "page" : undefined}
            className={cn(PRESS, ITEM_TONE(pathname.startsWith("/settings")), "flex h-16 w-[72px] flex-col items-center justify-center gap-1 rounded-[20px]", pathname.startsWith("/settings") && "bg-glass-lens")}
          >
            <Settings aria-hidden strokeWidth={1.6} className="size-[26px]" />
            <span className="text-xs leading-4 font-semibold">Settings</span>
          </Link>
        </>
      )}
      <div className="mt-auto flex flex-col items-center gap-3">
        <React.Suspense>
          <CheckInAction variant="rail" />
        </React.Suspense>
      </div>
    </nav>
  )
}

/** Laptop sidebar, 232 px, floating (inferred, I2), with Settings under a hairline. */
function Sidebar({ current, pathname }: { current: number; pathname: string }) {
  // Reports, Trends and the rest live in More (U21), so each destination is listed once.
  const extra = [{ href: "/settings", match: "/settings", label: "Settings", icon: Settings }]
  const extraActive = extra.some((e) => pathname.startsWith(e.match))
  const tab = extraActive ? -1 : current
  const go = useTabNavigate()
  const item = (href: string, label: string, Icon: LucideIcon, active: boolean, lit = false) => (
    <li key={label} className="relative">
      <Link
        href={href}
        onClick={(e) => go(href, e)}
        prefetch
        aria-current={active ? "page" : undefined}
        className={cn(PRESS, ITEM_TONE(active), "flex h-12 items-center gap-3 rounded-full px-4 text-[15px] leading-5 font-semibold", lit && "bg-glass-lens")}
      >
        <Icon aria-hidden strokeWidth={1.6} className="size-6 shrink-0" />
        {label}
      </Link>
    </li>
  )
  return (
    <nav aria-label="Primary" className={cn(GLASS, "fixed top-[calc(var(--inset-top)+12px)] bottom-3 left-3 z-30 hidden w-[232px] flex-col rounded-[28px] p-3 xl:flex")}>
      <Link
        href="/"
        aria-label="Pulse home"
        className="flex h-14 items-center rounded-full px-3 transition-[color] duration-150 ease-standard outline-none hover:text-foreground-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span aria-hidden className="flex items-center gap-2.5">
          <Mark className="size-7" />
          <Wordmark className="h-[17px]" />
        </span>
      </Link>
      <ul className="relative flex flex-col gap-1">
        <Lens index={tab} axis="y" className="inset-x-0 top-0 h-12 rounded-full" />
        {TABS.map((t, i) => item(TAB_ROOT[t.tab], t.label, t.icon, i === tab))}
      </ul>
      <div aria-hidden className="mx-3 my-2 h-px bg-foreground/8" />
      <ul className="flex flex-col gap-1">{extra.map((e) => item(e.href, e.label, e.icon, pathname.startsWith(e.match), pathname.startsWith(e.match)))}</ul>
      <div className="mt-auto space-y-3">
        <React.Suspense>
          <CheckInAction variant="sidebar" />
        </React.Suspense>
        <div className="px-3">
          <DemoChip />
        </div>
      </div>
    </nav>
  )
}

const ACTION_FACE =
  "bg-linear-to-br from-glass-action-top to-glass-action-bottom backdrop-blur-2xl backdrop-saturate-[2] ring-1 ring-glass-rim shadow-glass transition-[scale,filter] duration-150 ease-standard outline-none hover:brightness-105 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.95]"

/** Iridescent ringed monogram: "P" inside a luminous gradient ring echoing reference shot #3. */
function Monogram() {
  return (
    <span
      aria-hidden
      className="grid size-[34px] shrink-0 place-items-center rounded-full border-[2px] border-transparent font-numeric text-[15px] leading-none font-bold text-foreground shadow-thumb [background:linear-gradient(var(--action-face),var(--action-face))_padding-box,linear-gradient(135deg,var(--action-rim-from),var(--action-rim-to))_border-box]"
    >
      P
    </span>
  )
}

/**
 * The "Check in" / "Coach" floating Liquid Glass orb beside the capsule tab bar.
 */
function CheckInAction({ variant }: { variant: "float" | "rail" | "sidebar" }) {
  const { today } = useShellCalendar()
  const { coach } = useShellStatus()
  const params = useSearchParams()
  const { d } = parseDay(params.get("d") ?? undefined, today)
  const label = `Check in for ${dayLabel(d, today)}`
  if (coach) {
    const face =
      variant === "sidebar"
        ? "flex h-12 items-center gap-3 rounded-full pr-4 pl-2 text-[15px] leading-5 font-semibold"
        : cn("grid shrink-0 place-items-center rounded-full", variant === "rail" ? "size-14" : "size-[64px]")
    return (
      <Link href="/coach" aria-label="Open Coach" className={cn(ACTION_FACE, face)}>
        <Monogram />
        {variant === "sidebar" && "Coach"}
      </Link>
    )
  }
  if (variant === "sidebar")
    return (
      <SheetTrigger sheet="checkin" aria-label={label} className={cn(ACTION_FACE, "flex h-12 items-center gap-3 rounded-full pr-4 pl-2 text-[15px] leading-5 font-semibold")}>
        <Monogram />
        Check in
      </SheetTrigger>
    )
  return (
    <SheetTrigger
      sheet="checkin"
      aria-label={label}
      className={cn(
        ACTION_FACE,
        "grid shrink-0 place-items-center rounded-full",
        variant === "rail" ? "size-14" : "size-[64px]"
      )}
    >
      <Monogram />
    </SheetTrigger>
  )
}

/**
 * Navigation in three forms switched by CSS only (spec §4.2): the glass tab bar plus the round
 * action below 768 px (tab roots; detail screens show the action alone), the rail from 768 px and
 * the sidebar from 1280 px, each with the check-in action docked at its foot (D-L5).
 */
export function AppNav() {
  const pathname = usePathname()
  const index = TABS.findIndex((t) => t.tab === tabForPath(pathname))
  const root = ROOTS.has(pathname)
  // The coach and Settings keep the rail on laptop too: their own panel sits beside it, and two full sidebars read as one too many.
  const railOnly = pathname === "/coach" || pathname === "/settings"
  return (
    <>
      {/* No tab is current on the coach (tabForPath files it under Home); the Coach button is where you are. */}
      <Rail current={pathname.startsWith("/coach") || pathname.startsWith("/settings") ? -1 : index} wide={railOnly} pathname={pathname} />
      {!railOnly && <Sidebar current={index} pathname={pathname} />}
      <div className="pointer-events-none fixed inset-x-3 bottom-[max(calc(env(safe-area-inset-bottom)-6px),12px)] z-30 flex touch-manipulation justify-end gap-2 *:pointer-events-auto md:hidden" data-tabbar>
        {root && (
          <div className="flex min-w-0 flex-1">
            <TabBar current={index} />
          </div>
        )}
        {/* Not on Settings, nor on the coach, whose composer sits where the button would. */}
        {!pathname.startsWith("/settings") && !pathname.startsWith("/coach") && (
          <React.Suspense>
            <CheckInAction variant="float" />
          </React.Suspense>
        )}
      </div>
    </>
  )
}
