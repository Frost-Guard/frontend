import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Clock, Printer, Thermometer } from "lucide-react";
import { Link } from "react-router";
import { useMemo } from "react";
import { api } from "../lib/api";


type CycleItem={
    id:string;
    cycle_num:number;
    drug_plan?:string;
    started_on?:string;
}

type LogEntry = {
    id: string | number;
    cycle_id?:string | null;
    voice_text: string;
    temp_c: number | null;
    symptoms: string[];
    red_flags: string[];
    pain?:number|null;
    energy?:number|null;
    note?:string|null;
    alert_msg?:string|null;
    weather?:Record<string, unknown> | null;
    logged_at?:string;
    created_at: string;
};

function getStatus(log: LogEntry) {
    if ((log.temp_c ?? 0) >= 38.0 || log.red_flags?.length > 0) {
        return {
            label: "Alert",
            badge: "border-red-200 bg-red-50 text-red-700",
            icon: AlertTriangle,
        };
    }
    if ((log.temp_c ?? 0) >= 37.3 || log.symptoms?.length > 0) {
        return {
            label: "Watch",
            badge: "border-amber-200 bg-amber-50 text-amber-800",
            icon: Clock,
        };
    }
    return {
        label: "Clear",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        icon: CheckCircle2,
    };
}

export default function Timeline() {
    const { data: logs = [], isLoading, isError } = useQuery({
        queryKey: ["logs"],
        queryFn: async () => {
            const { data } = await api.get<LogEntry[]>("/logs");
            return data;
        },
    });


    const {data:cycles = []} = useQuery({
        queryKey:["cycles"],
        queryFn:async () => {
            const {data} = await api.get<CycleItem[]>("/cycles");
            return data
        },
        enabled:navigator.onLine,
    });

    const cycleMap = useMemo(
        () => new Map(cycles.map((c)=> [c.id, `Cycle ${c.cycle_num}`])),
        [cycles]
    )

    const grouped = logs.reduce<Record<string, LogEntry[]>>((acc, log) => {
        const timestamp = log.logged_at ?? log.created_at ?? "";
        const dateKey = new Date(timestamp).toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
        });
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(log);
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-slate-50 bg-medical-cross px-4 py-10">
            <div className="mx-auto max-w-4xl space-y-6">
                
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                            Doctor Timeline
                        </h1>
                        <p className="text-sm text-slate-600">
                            Your voice check-ins grouped by date.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 print:hidden">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-4 py-2 text-sm font-bold text-slate-900 shadow-[3px_3px_0_#0f172a] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
                        >
                            <Printer className="h-4 w-4" /> Print for Doctor
                        </button>
                        <Link
                            to="/home"
                            className="rounded-xl border-2 border-slate-900 bg-teal-700 px-4 py-2 text-sm font-bold text-white shadow-[3px_3px_0_#0f172a] -rotate-1 hover:rotate-0 transition-all"
                        >
                            + New Check-In
                        </Link>
                    </div>
                </div>

                
                {isLoading && (
                    <div className="rounded-2xl border-2 border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                        Loading your check-ins...
                    </div>
                )}

                {isError && (
                    <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-6 text-sm text-red-800">
                        Could not load logs. Make sure your backend is running and you are signed in.
                    </div>
                )}

                {!isLoading && !isError && logs.length === 0 && (
                    <div className="rounded-2xl border-2 border-slate-900 bg-white p-10 text-center shadow-[5px_5px_0_#0f172a]">
                        <p className="font-semibold text-slate-900">No check-ins yet</p>
                        <p className="mt-1 text-sm text-slate-500">
                            Complete a voice check-in on the home page to see it here.
                        </p>
                    </div>
                )}

              
                {Object.entries(grouped).map(([date, entries]) => (
                    <div key={date} className="space-y-3">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            {date}
                        </h2>
                        <div className="divide-y divide-slate-200 rounded-2xl border-2 border-slate-900 bg-white/90 shadow-[5px_5px_0_#0f172a] backdrop-blur-md">
                            {entries.map((log) => {
                                const status = getStatus(log);
                                const Icon = status.icon;
                                const timestamp = log.logged_at ?? log.created_at ?? "";
                                const time = new Date(timestamp).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                });
                                const cycleLabel = log.cycle_id
                                ? cycleMap.get(log.cycle_id) : null ;

                                return (
                                    <div
                                        key={log.id}
                                        className="flex flex-wrap items-start justify-between gap-4 p-5"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                                                <span>{time}</span>
                                                {cycleLabel && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-800">
                            <Thermometer className="h-3 w-3" /> {log.temp_c}°C
                          </span>
                                                )}
                                            </div>
                                       <div className="mt-3 space-y-2.5 text-sm">

  {log.voice_text && (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        You said
      </p>
      <p className="mt-0.5 italic text-slate-800">“{log.voice_text}”</p>
    </div>
  )}


  {log.symptoms?.length > 0 && (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Symptoms noted
      </p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {log.symptoms.map((symptom: string, i: number) => (
          <span
            key={i}
            className="inline-flex items-center rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800"
          >
            {symptom}
          </span>
        ))}
      </div>
    </div>
  )}


  {log.red_flags?.length > 0 && (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
        Warning signs
      </p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {log.red_flags.map((flag: string, i: number) => (
          <span
            key={i}
            className="inline-flex items-center rounded-md border border-red-300 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700"
          >
            {flag}
          </span>
        ))}
      </div>
    </div>
  )}


  {log.alert_msg && (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
        Advice given
      </p>
      <p className="mt-0.5 text-amber-900">{log.alert_msg}</p>
    </div>
  )}


  {log.note && (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Note
      </p>
      <p className="mt-0.5 text-slate-600">{log.note}</p>
    </div>
  )}
</div>
                                        </div>

                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${status.badge}`}
                                        >
                      <Icon className="h-3.5 w-3.5" /> {status.label}
                    </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}