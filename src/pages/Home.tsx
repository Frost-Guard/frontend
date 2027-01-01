import {useState, useRef, useEffect} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { WeatherCard } from "../components/WeatherCard";
import {
    UserCog,
    Activity,
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Clock,
    Mic,
    Phone,
    Send,
    Thermometer,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import { useMe } from "../lib/useMe";

type LogEntry = {
    id: string | number;
    voice_text: string;
    temp_c: number | null;
    symptoms: string[];
    red_flags: string[];
    logged_at: string;
    status: "NORMAL" | "WARNING" | "CRITICAL";
    alert_msg: string;
};

type StatusLevel = "Normal" | "Warning" | "Critical";

function getTriage(log?: LogEntry): {
    level: StatusLevel;
    message: string;
    cardClass: string;
    badgeClass: string;
    icon: typeof CheckCircle2;
} {
    if (!log) {
        return {
            level: "Normal",
            message: "No check-ins logged yet. Tap the mic below to record how you feel.",
            cardClass: "border-slate-900 bg-white/90",
            badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
            icon: CheckCircle2,
        };
    }

    if (log.status === "CRITICAL") {
        return {
            level: "Critical",
            message:log.alert_msg,
            cardClass: "border-red-600 bg-red-50/90",
            badgeClass: "border-red-300 bg-red-600 text-white",
            icon: AlertTriangle,
        };
    }

    if (log.status === "WARNING") {
        return {
            level: "Warning",
            message:log.alert_msg,
            cardClass: "border-amber-500 bg-amber-50/90",
            badgeClass: "border-amber-300 bg-amber-500 text-white",
            icon: Clock,
        };
    }

    return {
        level: "Normal",
        message: "Your latest check-in looks steady with no fever or red flags.",
        cardClass: "border-emerald-600 bg-emerald-50/80",
        badgeClass: "border-emerald-300 bg-emerald-600 text-white",
        icon: CheckCircle2,
    };
}

export default function Home() {
    const recognitionRef = useRef<any>(null);
    const queryClient = useQueryClient();
    const { data: user } = useMe();
    const [text, setText] = useState("");
    const [isListening, setIsListening] = useState(false);
    const queueRef = useRef("");
    const timerRef = useRef<number | null>(null);
    const [isTyping, setIsTyping] = useState(false);

    function typeText(newText: string) {
        queueRef.current += " " + newText;
        if (timerRef.current !== null) return;

        setIsTyping(true);
        timerRef.current = window.setInterval(() => {
            const next = queueRef.current.charAt(0);
            queueRef.current = queueRef.current.slice(1);
            setText((prev) => (prev + next).trimStart());

            if (!queueRef.current) {
                window.clearInterval(timerRef.current!);
                timerRef.current = null;
                setIsTyping(false);
            }
        }, 30);
    }

    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
        }
    }, []);

    const { data: logs = [], isLoading } = useQuery({
        queryKey: ["logs"],
        queryFn: async () => {
            const { data } = await api.get<LogEntry[]>("/logs");
            return data;
        },
        enabled:navigator.onLine
    });

    const submitMutation = useMutation({
        mutationFn: async (voice_text: string) => {
            const { data: draft } = await api.post("/logs/parse", { text: voice_text });
            const { data: log } = await api.post("/logs", {
                voice_text,
                temp_c: draft.temp_c,
                symptoms: draft.symptoms,
                red_flags: draft.red_flags,
            });
            return log;
        },
        onSuccess: (log) => {
            setText("");
            toast(log.alert_msg, { duration: 8000 });
            queryClient.invalidateQueries({ queryKey: ["logs"] });
        },
        onError: () => {
            toast.error("Could not save check-in. Please try again.");
        },
    });
    const toggleVoice = () => {

        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            toast.error("Voice not supported here. Use the text box below.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.lang = "en-US";
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onstart = () => setIsListening(true);

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event: any) => {
            setIsListening(false);
            if (event.error === "aborted") return;
            if (event.error === "not-allowed" || event.error === "service-not-allowed") {
                toast.error("Microphone permission blocked. Allow mic access and try again.");
                return;
            }
            if (event.error === "audio-capture") {
                toast.error("No microphone detected. Use the text box below.");
                return;
            }
            toast.error(`Voice error (${event.error}). You can type below.`);
        };

        recognition.onresult = (event: any) => {
            let finalTranscript = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript + " ";
                }
            }
            const clean = finalTranscript.trim();
            if (clean) {
                typeText(clean)
            }
        };

        try {
            recognition.start();
        } catch {
            setIsListening(false);
            toast.error("Could not start mic. Try again or type below.");
        }
    };


    const latestLog = logs[0];
    const recentLogs = logs.slice(0, 3);
    const triage = getTriage(latestLog);
    const TriageIcon = triage.icon;


    const clinicPhone = user?.profile?.clinic_phone;

    return (
        <div className="relative min-h-screen overflow-x-clip bg-slate-50 bg-medical-cross px-4 py-8 text-slate-900 sm:px-6">

            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-32 -left-32 h-[26rem] w-[26rem] rounded-full bg-teal-300/30 blur-3xl" />
                <div className="absolute -bottom-32 -right-32 h-[26rem] w-[26rem] rounded-full bg-sky-300/30 blur-3xl" />
            </div>

            <div className="mx-auto max-w-6xl space-y-6">

                <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/80 px-5 py-3 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-md">
                    <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-[2px_2px_0_#0f172a]">
              <Activity className="h-4 w-4" />
            </span>
                        <div>
                            <p className="text-sm font-extrabold tracking-tight text-slate-900">
                                Frost<span className="text-teal-600">Guard</span>
                            </p>
                            <p className="text-xs text-slate-500">
                                Hi{user?.profile?.name ? `, ${user.profile.name.split(" ")[0]}` : ""}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <Link
                            to="/profile"
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-white px-4 py-1.5 text-xs font-bold text-slate-900 shadow-[3px_3px_0_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                        >
                            <UserCog className="h-3.5 w-3.5" /> Profile
                        </Link>

                        <Link
                            to="/timeline"
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-white px-4 py-1.5 text-xs font-bold text-slate-900 shadow-[3px_3px_0_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                        >
                            Full Timeline <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </header>
<WeatherCard city={user?.profile?.city}/>

                <div className="grid gap-6 lg:grid-cols-12">

                    <section className="space-y-4 rounded-3xl border border-white/80 bg-white/60 p-4 shadow-[0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-md lg:col-span-7">
                        <div className="space-y-4 rounded-2xl border-2 border-slate-900 bg-white p-6 shadow-[5px_5px_0_#0f172a]">
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                    How are you feeling?
                                </h1>
                                <p className="mt-1 text-sm text-slate-500">
                                    Tap once and speak naturally. No typing required.
                                </p>
                            </div>


                            <button
                                type="button"
                                onClick={toggleVoice}
                                className={`relative flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-slate-900 bg-orange-600 py-7 text-lg font-extrabold tracking-tight text-white shadow-[5px_5px_0_#0f172a] -rotate-[0.5deg] hover:rotate-0 hover:bg-orange-700 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all cursor-pointer ${
                                    isListening ? "mic-pulse bg-red-600" : ""
                                }`}
                            >
                                <Mic className={`h-7 w-7 ${isListening ? "animate-bounce" : ""}`} />
                                {isListening ? "Listening... Tap when done" : "Tap to speak"}
                            </button>


                            <div className="space-y-2.5 pt-2">
                                <label
                                    htmlFor="symptom-text"
                                    className="block text-xs font-bold uppercase tracking-wider text-slate-500"
                                >
                                    Or type it here
                                </label>
                                <textarea
                                    id="symptom-text"
                                    rows={3}
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    placeholder='e.g. "My temp is 37.8 and my fingers feel tingly"'
                                    className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none transition-colors"
                                />
                                <button
                                    type="button"
                                    disabled={!text.trim() || isTyping || submitMutation.isPending}
                                    onClick={() => submitMutation.mutate(text.trim())}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-gradient-to-r from-teal-600 to-sky-600 py-3 text-sm font-bold text-white shadow-[4px_4px_0_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-50 transition-all cursor-pointer"
                                >
                                    <Send className="h-4 w-4" />
                                    {submitMutation.isPending ? "Saving check-in..." : "Save my check-in"}
                                </button>
                            </div>
                        </div>
                    </section>


                    <aside className="space-y-5 lg:col-span-5">

                        <div
                            className={`rounded-2xl border-2 p-5 shadow-[5px_5px_0_#0f172a] ${triage.cardClass}`}
                        >
                            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Latest status
                </span>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${triage.badgeClass}`}
                                >
                  <TriageIcon className="h-3.5 w-3.5" />
                                    {triage.level}
                </span>
                            </div>
                            <p className="mt-3 text-sm font-semibold text-slate-900">
                                {triage.message}
                            </p>
                            {latestLog?.temp_c !== null && latestLog?.temp_c !== undefined && (
                                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-800">
                                    <Thermometer className="h-3.5 w-3.5 text-teal-700" />
                                    Last temp: {latestLog.temp_c}°C
                                </div>
                            )}
                        </div>


                        <div className="rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-[5px_5px_0_#0f172a]">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h2 className="text-sm font-extrabold text-slate-900">
                                        Need your care team?
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {clinicPhone
                                            ? `Saved clinic number: ${clinicPhone}`
                                            : "No clinic phone saved yet."}
                                    </p>
                                </div>

                                {clinicPhone && (
                                    <Link
                                        to="/profile"
                                        className="shrink-0 text-xs font-bold text-teal-700 hover:text-teal-900 hover:underline"
                                    >
                                        Edit
                                    </Link>
                                )}
                            </div>

                            {clinicPhone ? (
                                <a
                                    href={`tel:${clinicPhone}`}
                                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-teal-700 py-3.5 text-sm font-extrabold text-white shadow-[4px_4px_0_#0f172a] rotate-[0.5deg] hover:rotate-0 hover:bg-teal-800 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
                                >
                                    <Phone className="h-4 w-4" /> Call clinic
                                </a>
                            ) : (
                                <Link
                                    to="/profile"
                                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-slate-100 py-3.5 text-sm font-extrabold text-slate-900 shadow-[4px_4px_0_#0f172a] -rotate-[0.5deg] hover:rotate-0 hover:bg-teal-50 hover:text-teal-900 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
                                >
                                    <Phone className="h-4 w-4" /> Add clinic phone
                                </Link>
                            )}
                        </div>
                    </aside>
                </div>


                <section className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                            Recent Check-Ins
                        </h2>
                        <Link
                            to="/timeline"
                            className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-900"
                        >
                            View full timeline <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="divide-y divide-slate-200 rounded-2xl border-2 border-slate-900 bg-white/90 shadow-[5px_5px_0_#0f172a] backdrop-blur-md">
                        {isLoading && (
                            <div className="p-6 text-center text-sm text-slate-500">
                                Loading your Check-Ins...
                            </div>
                        )}

                        {!isLoading && recentLogs.length === 0 && (
                            <div className="p-6 text-center text-sm text-slate-500">
                                No check-ins yet. Your last three Check-Ins show up here.
                            </div>
                        )}

                        {recentLogs.map((log) => {
                            const status = getTriage(log);
                            const Icon = status.icon;
                            return (
                                <div
                                    key={log.id}
                                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                                >
                                    <div className="space-y-0.5">
                                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <span>
                        {new Date(log.logged_at).toLocaleString([], {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                      </span>
                                            {log.temp_c !== null && (
                                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-800">
                          {log.temp_c}°C
                        </span>
                                            )}
                                        </div>
                                        <p className="text-sm font-medium text-slate-900">
                                            {log.voice_text}
                                        </p>
                                    </div>

                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${status.badgeClass}`}
                                    >
                    <Icon className="h-3.5 w-3.5" />
                                        {status.level}
                  </span>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
}