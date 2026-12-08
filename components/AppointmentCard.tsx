import { Appointment } from "@/lib/types";

interface Props {
  appointment: Appointment;
  onClick: () => void;
  compact?: boolean;
  style?: React.CSSProperties;
}

const STATUS_STYLES: Record<string, string> = {
  confirmed: "bg-white/15 text-white",
  cancelled: "bg-white/15 text-white",
  pending: "bg-white/15 text-white",
  completed: "bg-white/15 text-white",
  no_show: "bg-white/15 text-white",
};

const SOURCE_STYLES: Record<
  string,
  { className: string; icon: string; label: string }
> = {
  ai_call: {
    className: "bg-white/15 text-white",
    icon: "🤖",
    label: "AI call",
  },
  manual: {
    className: "bg-white/15 text-white",
    icon: "✍️",
    label: "Manual",
  },
  web: { className: "bg-white/15 text-white", icon: "🌐", label: "Web" },
};

export default function AppointmentCard({
  appointment,
  onClick,
  compact,
  style,
}: Props) {
  const start = new Date(appointment.start_time);

  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className={`card-in group flex w-full items-center justify-between rounded-xl border border-navy bg-navy text-left text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-deep hover:shadow-md ${
        compact ? "px-4 py-3" : "p-5"
      }`}
    >
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex shrink-0 flex-col items-center justify-center rounded-lg bg-white/10 px-3 py-2 text-center">
          <span className="font-display text-sm font-semibold text-white">
            {start.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {!compact && (
            <span className="text-[11px] uppercase tracking-wide text-white/70">
              {start.toLocaleDateString([], { month: "short", day: "numeric" })}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium text-white">
            {appointment.customer_name ?? "Unknown"}
          </p>
          <p className="truncate text-xs text-white/75">
            {appointment.service_name ?? "Service TBD"}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {!compact && (
          <span
            className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium sm:inline-flex ${SOURCE_STYLES[appointment.source].className}`}
          >
            <span>{SOURCE_STYLES[appointment.source].icon}</span>
            {SOURCE_STYLES[appointment.source].label}
          </span>
        )}
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
            STATUS_STYLES[appointment.status]
          }`}
        >
          {appointment.status}
        </span>
        <span className="text-white/80 transition-transform group-hover:translate-x-0.5">
          ›
        </span>
      </div>
    </button>
  );
}
