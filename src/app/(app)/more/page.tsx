import { connection } from "next/server"
import {
  Activity,
  Archive,
  BookOpen,
  BotMessageSquare,
  CalendarDays,
  CalendarRange,
  ChartLine,
  Database,
  Flame,
  Heart,
  HeartPulse,
  ListChecks,
  Moon,
  Palette,
  Plug,
  Sparkles,
  UserRound,
  Waves,
} from "lucide-react"
import { formatDay, rangeLabel } from "@/lib/format"
import { coachAccess } from "@/server/coach/store"
import { userCtx } from "@/server/queries/common"
import { getMore } from "@/server/queries/settings"
import { LinkList, MORE_COLUMN, type LinkListRow } from "@/components/shells/LinkList"
import { PageShell } from "@/components/shells/PageShell"
import { About } from "./About"
import { SCORE_DOCS } from "./how-it-works/content"

export const metadata = { title: "Browse" }

/** Browse `/more`: Apple Health-style categorized hub with tinted glass icon badges. */
export default async function MorePage() {
  await connection()
  const ctx = await userCtx()
  const [vm, coach] = await Promise.all([getMore(ctx), coachAccess(ctx.db, ctx.userId)])

  const categories: LinkListRow[] = [
    { icon: Flame, iconClass: "bg-warning/15 text-warning-text", label: "Activity", description: "Strain, workouts & daily movement", href: "/activities" },
    { icon: Heart, iconClass: "bg-recovery-red/14 text-recovery-red-text", label: "Heart", description: "Heart rate, HRV & resting baseline", href: "/health/heart-rate" },
    { icon: Moon, iconClass: "bg-sleep/16 text-sleep-deep dark:text-sleep", label: "Sleep", description: "Stages, consistency & tonight’s plan", href: "/sleep" },
    { icon: HeartPulse, iconClass: "bg-optimal/14 text-optimal-text", label: "Recovery", description: "Readiness score & drivers", href: "/recovery" },
    { icon: Activity, iconClass: "bg-strain/14 text-strain-text", label: "Vital Signs", description: "Health Monitor & baseline alerts", href: "/health/monitor" },
    { icon: Waves, iconClass: "bg-stress-medium/14 text-stress-medium-text", label: "Stress & Energy", description: "Daytime stress monitor & recovery", href: "/health/stress" },
    { icon: Sparkles, iconClass: "bg-coach/15 text-coach-text", label: "Pulse Age", description: "Healthspan & pace of aging", href: "/health/healthspan" },
    { icon: ChartLine, iconClass: "bg-stress-low/14 text-stress-low-text", label: "Trends", description: "Up to 1 year of history", href: "/trends" },
    ...(coach
      ? [{ icon: BotMessageSquare, iconClass: "bg-coach/16 text-coach-text", label: "Coach", description: "Ask about your data or log a day", href: "/coach" }]
      : []),
  ]

  const settings: LinkListRow[] = [
    { icon: UserRound, iconClass: "bg-foreground/[0.07] text-foreground-secondary", label: "Account", href: "/settings?s=account" },
    { icon: Plug, iconClass: "bg-strain/12 text-strain-text", label: "Data source", href: "/settings?s=source" },
    { icon: Palette, iconClass: "bg-coach/12 text-coach-text", label: "Appearance & app", href: "/settings?s=app" },
    ...(coach ? [{ icon: BotMessageSquare, iconClass: "bg-optimal/12 text-optimal-text", label: "Coach settings", href: "/settings?s=coach" }] : []),
  ]

  const reports: LinkListRow[] = [
    ...(vm.latestWeek
      ? [{ icon: CalendarRange, iconClass: "bg-strain/12 text-strain-text", label: "Weekly report", aside: rangeLabel(vm.latestWeek.start, vm.latestWeek.end), href: `/reports/${vm.latestWeek.period}` }]
      : []),
    ...(vm.latestMonth
      ? [{ icon: CalendarDays, iconClass: "bg-sleep/14 text-sleep-deep dark:text-sleep", label: "Monthly report", aside: formatDay(vm.latestMonth.start, { month: "long" }), href: `/reports/${vm.latestMonth.period}` }]
      : []),
    { icon: Archive, iconClass: "bg-foreground/[0.07] text-foreground-secondary", label: "All reports", aside: vm.reportCount ? String(vm.reportCount) : undefined, href: "/reports" },
  ]

  return (
    <PageShell title="Browse">
      <div className={MORE_COLUMN}>
        <LinkList title="Health Categories" rows={categories} columns={2} />
        <LinkList title="Reports" rows={reports} />
        <LinkList
          title="Journal"
          rows={[
            {
              icon: ListChecks,
              iconClass: "bg-optimal/14 text-optimal-text",
              label: "Behaviours",
              aside: `${vm.behaviours.shown} of ${vm.behaviours.total} shown`,
              href: "/more/behaviours",
            },
          ]}
        />
        <LinkList title="Account & settings" rows={settings} className="xl:hidden" />
        <LinkList
          title="Help & Data"
          rows={[
            { icon: BookOpen, iconClass: "bg-stress-low/12 text-stress-low-text", label: "How Pulse works", aside: `${SCORE_DOCS.length} scores`, href: "/more/how-it-works" },
            { icon: Database, iconClass: "bg-foreground/[0.07] text-foreground-secondary", label: "Export your data", aside: "CSV, JSON", href: "/more/data" },
          ]}
        />
        <About version={vm.version} scoringVersion={vm.scoringVersion} />
      </div>
    </PageShell>
  )
}
