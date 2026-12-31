import { Bell, Calendar, Mic } from "lucide-react";

const items = [
    {
        icon: Mic,
        title: "1. Voice-First Logging",
        desc: "Speak naturally when numbness or pain makes typing hard.",
    },
    {
        icon: Bell,
        title: "2. Instant 38°C Fever Alert",
        desc: "If your temperature is 38°C or higher, you're told to call your care team right away.",
    },
    {
        icon: Calendar,
        title: "3. Doctor-Ready Timeline",
        desc: "Logs stay grouped by date so you can share them at your next visit.",
    },
];

export function FeatureCards() {
    return (
        <div id="features" className="mx-auto max-w-6xl px-6 py-8">
            <h2 className="mb-5 text-2xl font-extrabold tracking-tight text-slate-900">
                How it works
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
                {items.map(({ icon: Icon, title, desc }) => (
                    <div
                        key={title}
                        className="rounded-xl border-2 border-slate-900 bg-white p-5 shadow-[5px_5px_0_#0f172a]"
                    >
                        <Icon className="mb-3 h-5 w-5 text-teal-700" />
                        <h3 className="font-semibold text-slate-900">{title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}