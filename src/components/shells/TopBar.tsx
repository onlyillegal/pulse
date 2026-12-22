"use client"

import Link from "next/link"
import * as React from "react"
import { FlaskConical, ChevronRight } from "lucide-react"
import { BandIcon } from "@/components/brand/BandIcon"
import { useSyncing } from "@/lib/sync-activity"
import { cn } from "@/lib/utils"
import { COLUMN_WIDTH } from "./column"
import { ago, agoShort } from "@/lib/format"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useNow } from "@/hooks/use-now"
import { DateSwitcher, type DateSwitcherProps } from "./DateSwitcher"
import { SyncNowButton } from "./SyncNowButton"
import { useClock, useShellStatus, type ShellStatus } from "./ShellStatus"

// The pieces every header shares (spec §4.3, §4.4): the ground fill, the 24 px fade, sync status.

/** Header fill: the page ground at viewport size, so a header pinned to the top lines up with the fixed ground (C2). */
export const HEADER_FILL = "bg-(image:--page-ground) bg-no-repeat [background-size:100%_100vh]"
/** The lower 24 px fade content scrolls into, with soft frosted glass refraction. */
export const HEADER_FADE = "pb-5 mask-b-from-[calc(100%-22px)] backdrop-blur-md"
/** Detail header title and compact bar title roles. */
export const HEADER_TITLE = "text-[13px] leading-5 font-bold tracking-[0.04em] uppercase"

type SyncView = { dot: string; label: string; line: string }

function syncView(s: ShellStatus, nowMs: number | null, formatClock: (ms: number, timeZone?: string) => string): SyncView {
  const last = s.sync.lastSuccessAt
  const rel = last && nowMs ? ago(last, nowMs) : null
  const at = last ? formatClock(last, s.timeZone) : null
  if (s.connection === "auth_revoked" || s.sync.state === "error")
    return { dot: "bg-recovery-red", label: "Sync failed", line: at ? `Sync failed. Last success ${at}` : "Sync failed" }
  if (s.sync.state === "syncing") return { dot: "bg-coach animate-pulse motion-reduce:animate-none", label: "Syncing…", line: "Syncing now…" }
  if (s.sync.state === "stale")
    return { dot: "bg-warning", label: rel ? `Last sync ${rel}` : "Sync is behind", line: at ? `Last sync ${at}` : "Sync is behind" }
  return { dot: "bg-optimal", label: rel ? `Synced ${rel}` : "Synced", line: at ? `Last sync ${at}` : "Synced" }
}

/**
 * The Fitbit Air band in the sync slot: steady, a status dot; syncing, two blue arcs turning around it.
 */
function Band({ dot, syncing }: { dot: string; syncing: boolean }) {
  return (
    <span aria-hidden className="relative ml-0.5 grid size-6 place-items-center">
      <BandIcon className="size-[20px]" />
      {syncing ? (
        <svg viewBox="0 0 36 36" className="absolute -inset-1 size-8 text-strain-text motion-safe:animate-spin motion-safe:[animation-duration:1.4s]">
          <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeOpacity=".18" strokeWidth="1.8" />
          <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="25 25.3" />
        </svg>
      ) : (
        <span className={cn("absolute -top-0.5 -right-1 size-2 rounded-full ring-2 ring-background-top", dot)} />
      )}
    </span>
  )
}

const SYNC_TRIGGER =
  "relative inline-flex items-center gap-1.5 rounded-full bg-linear-to-b from-glass-top to-glass-bottom px-2.5 text-foreground backdrop-blur-xl shadow-card ring-1 ring-glass-rim transition-[color,scale,filter] duration-150 ease-standard outline-none hover:from-card-hover focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.96]"

/** Sync freshness glass capsule pill, opening the sync popover. */
export function SyncStatus() {
  const s = useShellStatus()
  const formatClock = useClock()
  const nowMs = useNow()
  const syncing = useSyncing() || s.sync.state === "syncing"
  const v = syncView(syncing ? { ...s, sync: { ...s.sync, state: "syncing" } } : s, nowMs, formatClock)
  const short = s.mode === "demo" ? "Demo" : s.sync.lastSuccessAt && nowMs ? agoShort(s.sync.lastSuccessAt, nowMs) : ""
  return (
    <Popover>
      <PopoverTrigger
        aria-label={s.mode === "demo" ? `Demo data. ${v.label}` : v.label}
        className={cn(SYNC_TRIGGER, "h-9 min-w-9 justify-center")}
      >
        <span data-sync-text className="min-w-[2.5ch] text-right font-numeric text-[13px] leading-4 font-semibold text-foreground-secondary tabular-nums">
          {short}
        </span>
        <Band dot={v.dot} syncing={syncing} />
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={8}
        collisionPadding={12}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="w-72 gap-0 p-0"
      >
        <Link
          href="/settings?s=source"
          className="flex items-center gap-3 rounded-t-[inherit] p-4 outline-none transition-[background-color] duration-150 ease-standard hover:bg-foreground/[0.04] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-2xl bg-foreground/[0.06]">
            <BandIcon className="size-5" strokeWidth={1.4} />
          </span>
          <div className="min-w-0">
            <p className="text-[15px] leading-5 font-semibold">{s.mode === "demo" ? "Demo data" : "Google Health"}</p>
            <p className="flex items-center gap-1.5 text-[13px] leading-[18px] text-muted-foreground tabular-nums">
              <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", v.dot)} />
              {v.line}
            </p>
          </div>
          <ChevronRight aria-hidden className="ml-auto size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        </Link>
        {s.mode === "demo" && <p className="-mt-2 px-4 pb-3 text-[13px] leading-[18px] text-muted-foreground">Generated data, not from a device.</p>}
        <div className="border-t border-border p-3">
          <SyncNowButton size="sm" className="w-full" />
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Apple Health top-right profile avatar button linking to Settings. */
export function ProfileButton({ className }: { className?: string }) {
  const { avatar } = useShellStatus()
  return (
    <Link
      href="/settings"
      aria-label="Settings"
      className={cn(
        "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-linear-to-b from-glass-top to-glass-bottom p-[2px] backdrop-blur-xl shadow-card ring-1 ring-glass-rim transition-[scale,filter] duration-150 ease-standard outline-none hover:from-card-hover focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.95]",
        className
      )}
    >
      {avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- user photo from Google or /avatar
        <img src={avatar} alt="" referrerPolicy="no-referrer" className="size-full rounded-full object-cover" />
      ) : (
        <span className="grid size-full place-items-center rounded-full bg-foreground/[0.06] text-foreground">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
            <circle cx="12" cy="8.5" r="3.5" />
            <path d="M5 19c1.5-3.2 4-4.5 7-4.5s5.5 1.3 7 4.5" strokeLinecap="round" />
          </svg>
        </span>
      )}
    </Link>
  )
}

/** "Demo data" chip for the laptop sidebar footer, shown only in demo mode. */
export function DemoChip() {
  const s = useShellStatus()
  if (s.mode !== "demo") return null
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant="outline"
          tabIndex={0}
          className="h-6 gap-1 rounded-full border-glass-rim bg-secondary/70 px-2.5 text-[11px] font-bold tracking-[0.08em] text-foreground-secondary uppercase backdrop-blur-md outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <FlaskConical aria-hidden strokeWidth={1.75} className="size-3!" />
          Demo data
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="top">You’re looking at generated demo data.</TooltipContent>
    </Tooltip>
  )
}

/** Sticky header frame with soft frosted liquid glass fade. */
export function HeaderFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <header
      className={cn("pointer-events-none sticky top-0 z-20 pt-[var(--inset-top)] *:pointer-events-auto", HEADER_FILL, HEADER_FADE, className)}
    >
      {children}
    </header>
  )
}

/** A three-slot header row: left, centred title, right. */
export function HeaderRow({ left, center, right, className }: { left?: React.ReactNode; center: React.ReactNode; right?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid h-13 grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 md:h-14 md:px-4", className)}>
      <div className="flex min-w-0 items-center justify-start">{left}</div>
      <div className="flex min-w-0 flex-col items-center">{center}</div>
      <div className="flex min-w-0 items-center justify-end">{right}</div>
    </div>
  )
}

/** Apple Health-style tab root header: bold left-aligned large title, sync pill + circular profile avatar top-right. */
export function TitleHeader({ title, dateSwitcher }: { title: string; dateSwitcher?: DateSwitcherProps }) {
  return (
    <HeaderFrame>
      <div className={cn("flex h-14 items-center justify-between gap-3 px-4 md:h-16 md:px-6 xl:px-8", COLUMN_WIDTH)}>
        <h1 className="truncate text-[30px] leading-9 font-bold tracking-[-0.03em] text-foreground md:text-[34px]">{title}</h1>
        <div className="flex shrink-0 items-center gap-2">
          <SyncStatus />
          <ProfileButton />
        </div>
      </div>
      {dateSwitcher && (
        <div className="flex justify-center pt-1">
          <DateSwitcher {...dateSwitcher} />
        </div>
      )}
    </HeaderFrame>
  )
}
