import {
  Activity,
  Archive,
  BookOpen,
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
import { SCORING_VERSION } from "@/server/pipeline"
import { APP_VERSION } from "@/server/queries/settings"
import { LinkListSkeleton, MORE_COLUMN } from "@/components/shells/LinkList"
import { PageShell } from "@/components/shells/PageShell"
import { About } from "./About"

/** Browse loading skeleton matching the Apple Health categorized layout. */
export default function Loading() {
  return (
    <PageShell loading title="Browse">
      <div className={MORE_COLUMN}>
        <LinkListSkeleton
          title="Health Categories"
          columns={2}
          rows={[
            { icon: Flame, iconClass: "bg-warning/15 text-warning-text", label: "Activity", description: "Strain, workouts & daily movement" },
            { icon: Heart, iconClass: "bg-recovery-red/14 text-recovery-red-text", label: "Heart", description: "Heart rate, HRV & resting baseline" },
            { icon: Moon, iconClass: "bg-sleep/16 text-sleep-deep dark:text-sleep", label: "Sleep", description: "Stages, consistency & tonight’s plan" },
            { icon: HeartPulse, iconClass: "bg-optimal/14 text-optimal-text", label: "Recovery", description: "Readiness score & drivers" },
            { icon: Activity, iconClass: "bg-strain/14 text-strain-text", label: "Vital Signs", description: "Health Monitor & baseline alerts" },
            { icon: Waves, iconClass: "bg-stress-medium/14 text-stress-medium-text", label: "Stress & Energy", description: "Daytime stress monitor & recovery" },
            { icon: Sparkles, iconClass: "bg-coach/15 text-coach-text", label: "Pulse Age", description: "Healthspan & pace of aging" },
            { icon: ChartLine, iconClass: "bg-stress-low/14 text-stress-low-text", label: "Trends", description: "Up to 1 year of history" },
          ]}
        />
        <LinkListSkeleton
          title="Reports"
          rows={[
            { icon: CalendarRange, iconClass: "bg-strain/12 text-strain-text", label: "Weekly report" },
            { icon: CalendarDays, iconClass: "bg-sleep/14 text-sleep-deep dark:text-sleep", label: "Monthly report" },
            { icon: Archive, iconClass: "bg-foreground/[0.07] text-foreground-secondary", label: "All reports" },
          ]}
        />
        <LinkListSkeleton
          title="Journal"
          rows={[{ icon: ListChecks, iconClass: "bg-optimal/14 text-optimal-text", label: "Behaviours" }]}
        />
        <div className="xl:hidden">
          <LinkListSkeleton
            title="Account & settings"
            rows={[
              { icon: UserRound, iconClass: "bg-foreground/[0.07] text-foreground-secondary", label: "Account" },
              { icon: Plug, iconClass: "bg-strain/12 text-strain-text", label: "Data source" },
              { icon: Palette, iconClass: "bg-coach/12 text-coach-text", label: "Appearance & app" },
            ]}
          />
        </div>
        <LinkListSkeleton
          title="Help & Data"
          rows={[
            { icon: BookOpen, iconClass: "bg-stress-low/12 text-stress-low-text", label: "How Pulse works" },
            { icon: Database, iconClass: "bg-foreground/[0.07] text-foreground-secondary", label: "Export your data" },
          ]}
        />
        <div aria-hidden className="contents">
          <About version={APP_VERSION} scoringVersion={SCORING_VERSION} />
        </div>
      </div>
    </PageShell>
  )
}
