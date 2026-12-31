import { useRef } from "react";

import { ArrowUpRight, Mic } from "lucide-react";
    import { Navbar } from "../components/Header.tsx";
import { VoiceCheckIn } from "../components/VoiceCheckIn";
import { WeatherBanner } from "../components/WeatherBanner";
import { FeatureCards } from "../components/FeatureCards";

const sampleTimeline = [
    {
        date: "May 14 · 8:20 PM",
        summary: "38.2°C · Chills, hot forehead",
        status: "Alert",
        badge: "border-red-200 bg-red-50 text-red-700",
    },
    {
        date: "May 13 · 9:05 AM",
        summary: "37.1°C · Mild fatigue, cold fingers",
        status: "Watch",
        badge: "border-amber-200 bg-amber-50 text-amber-800",
    },
    {
        date: "May 12 · 6:45 PM",
        summary: "36.7°C · Feeling steady, no fever",
        status: "Clear",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
];

export function Landing() {
    const checkInRef = useRef<HTMLDivElement>(null);

    const scrollToCheckIn = () =>
        checkInRef.current?.scrollIntoView({ behavior: "smooth" });

    return (
        <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
            {/* Corner radial glows */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-teal-300/30 blur-3xl" />
                <div className="absolute top-1/3 -right-40 h-[30rem] w-[30rem] rounded-full bg-sky-300/30 blur-3xl" />
                <div className="absolute -bottom-32 left-1/4 h-[26rem] w-[26rem] rounded-full bg-cyan-200/30 blur-3xl" />
            </div>

            <Navbar onStart={scrollToCheckIn} />

            {/* Section 1: Hero */}
            <section className="relative bg-medical-cross bg-gradient-to-b from-sky-50/70 via-white/60 to-white px-6 pb-12 pt-12">
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute top-10 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-sky-200/25 blur-3xl" />
                    <div className="absolute bottom-0 right-10 h-72 w-72 rounded-full bg-teal-200/25 blur-3xl" />
                </div>

                <main className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-start">
                    <div className="space-y-5">
            <span className="inline-block rounded-full border border-teal-200/80 bg-white/70 px-3.5 py-1 text-xs font-medium text-teal-800 backdrop-blur-sm">
              Designed for oncology patients with neuropathy & finger pain
            </span>
                        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                            REPORT SYMPTOMS BY SPEAKING.
                        </h1>
                        <p className="max-w-lg text-slate-600">
                            Tap one big button, speak naturally, and log symptoms without typing every check-in.
                        </p>

                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={scrollToCheckIn}
                                className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[4px_4px_0_#0f172a] -rotate-1 hover:rotate-0 hover:bg-teal-800 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all cursor-pointer"
                            >
                                <Mic className="h-4 w-4" /> Start Voice Check-In
                            </button>
                            <a
                                href="#timeline"
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white/75 px-4 py-3 text-sm font-medium text-teal-700 backdrop-blur-sm hover:bg-white transition-colors"
                            >
                                View Doctor Timeline <ArrowUpRight className="h-4 w-4" />
                            </a>
                        </div>
                    </div>

                    <div
                        ref={checkInRef}
                        className="space-y-4 rounded-3xl border border-white/80 bg-white/60 p-4 shadow-[0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-md"
                    >
                        <VoiceCheckIn onSaved={() => {}} />
                        <WeatherBanner />
                    </div>
                </main>
            </section>

            {/* Section 2: How it works (tighter spacing) */}
            <section id="how-it-works" className="border-y border-slate-200/70 bg-white bg-medical-grid py-4">
                <FeatureCards />
            </section>

            {/* Section 3: Sample Doctor Timeline */}
            <section id="timeline" className="bg-gradient-to-b from-teal-50/70 to-sky-50/40 px-6 py-12">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-4 flex items-center gap-2.5">
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                            Doctor Timeline
                        </h2>
                        <span className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              Example
            </span>
                    </div>

                    <div className="divide-y divide-slate-200/80 rounded-2xl border-2 border-slate-900 bg-white/85 shadow-[5px_5px_0_#0f172a] backdrop-blur-md">
                        {sampleTimeline.map((entry) => (
                            <div
                                key={entry.date}
                                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                            >
                                <div>
                                    <div className="text-xs font-semibold text-slate-500">{entry.date}</div>
                                    <div className="mt-0.5 text-sm font-medium text-slate-900">{entry.summary}</div>
                                </div>
                                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${entry.badge}`}>
                  {entry.status}
                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}