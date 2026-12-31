import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, Check, Mic, Phone, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../lib/api";

type VoiceDraft = { temp_c: number | null; symptoms: string[]; red_flags: string[]; source?: string }

export function VoiceCheckIn({ onSaved }: { onSaved: () => void }) {
    const [transcript, setTranscript] = useState("I have chills and my forehead feels hot — 38.2°C.");
    const [draft, setDraft] = useState<VoiceDraft>({
        temp_c: 38.2,
        symptoms: ["chills", "hot forehead"],
        red_flags: [],
        source: "gemini",
    });
    const [savedAt, setSavedAt] = useState<string | null>(null);

    const parseMutation = useMutation({
        mutationFn: async (text: string): Promise<VoiceDraft> => {
            const { data } = await api.post<VoiceDraft>("/logs/parse", { text });
            return data;
        },
        onSuccess: (parsed) => {
            setDraft(parsed);
            toast.success("Symptoms extracted");
        },
        onError: () => toast.error("Could not parse voice note"),
    });

    const saveMutation = useMutation({
        mutationFn: async () => {
            const { data } = await api.post("/logs", {
                voice_text: transcript,
                temp_c: draft.temp_c,
                symptoms: draft.symptoms,
                red_flags: draft.red_flags,
            });
            return data;
        },
        onSuccess: () => {
            setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
            toast.success("Log saved");
            onSaved();
        },
        onError: () => toast.error("Sign in first or check API"),
    });

    const isCritical = (draft.temp_c ?? 0) >= 38.0 || draft.red_flags.length > 0;

    return (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-[5px_5px_0_#0f172a]">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">Voice Check-In</span>
                {savedAt && <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-700">Saved {savedAt}</span>}
            </div>

            <button
                type="button"
                onClick={() => parseMutation.mutate(transcript)}
                disabled={parseMutation.isPending}
                className={`relative flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-orange-600 py-4 font-bold tracking-tight text-white shadow-[4px_4px_0_#0f172a] rotate-[0.5deg] hover:rotate-0 hover:bg-orange-700 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:opacity-60 transition-all ${
                    parseMutation.isPending ? "mic-pulse" : ""
                }`}
            >
                <Mic className={`h-5 w-5 ${parseMutation.isPending ? "animate-bounce" : ""}`} />
                {parseMutation.isPending ? "Listening & Parsing..." : "Press to Speak / Parse"}
            </button>

            <textarea
                rows={2}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 focus:border-teal-600 focus:outline-none"
            />

            <div className="flex flex-wrap gap-2 text-xs">
                {draft.temp_c !== null && (
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-800">{draft.temp_c}°C</span>
                )}
                {draft.symptoms.map((s) => (
                    <span key={s} className="rounded-full bg-sky-50 px-3 py-1 text-sky-800">{s}</span>
                ))}
            </div>

            {isCritical && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900">
                    <div className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <span>FEVER ALERT: Contact oncology team & notify caregiver.</span>
                    </div>
                    <a
                        href="tel:911"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                        <Phone className="h-3.5 w-3.5" /> Call Clinic
                    </a>
                </div>
            )}

            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={() => saveMutation.mutate()}
                    disabled={saveMutation.isPending}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
                >
                    <Check className="h-4 w-4" /> Confirm
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setTranscript("");
                        setDraft({ temp_c: null, symptoms: [], red_flags: [], source: "gemini" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                    <RotateCcw className="h-4 w-4" /> Clear
                </button>
            </div>
        </div>
    );
}