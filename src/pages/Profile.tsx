import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { ChemoCycleCard } from "../components/ChemoCycleCard";
import {
    Activity,
    ArrowLeft,
    CheckCircle2,
    LogOut,
    MapPin,
    Mail,
    Phone,
    Save,
    ShieldAlert,
    User,
    Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { api, TOKEN_KEY } from "../lib/api";
import { useMe } from "../lib/useMe";
import * as React from "react";

type ProfilePayload = {
    name: string |null;
    city: string;
    clinic_phone: string;
    caregiver_name: string;
    caregiver_email: string;
    fever_alert_c: number;
};

const MAX_FEVER_ALERT_C = 38;

export default function Profile() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { data: me, isLoading } = useMe();

    const [fullName, setFullName] = useState("");
    const [city, setCity] = useState("");
    const [clinicPhone, setClinicPhone] = useState("");
    const [caregiverName, setCaregiverName] = useState("");
    const [caregiverEmail, setCaregiverEmail] = useState("");
    const [feverAlertTemp, setFeverAlertTemp] = useState<string>("38");
    const [savedBanner, setSavedBanner] = useState(false);

    useEffect(() => {
        if (!me) return;
         const root = me as Record<string, unknown>;
        const profile = (root.profile ?? root) as Record<string, unknown>;
        setFullName(String(profile.name ?? profile.full_name ?? ""));
        setCity(String(profile.city ?? ""));
        setClinicPhone(String(profile.clinic_phone ?? ""));
        setCaregiverName(String(profile.caregiver_name ?? ""));
        setCaregiverEmail(String(profile.caregiver_email ?? ""));

        const rawTemp = Number(profile.fever_limit_c ?? profile.fever_alert_temp_c ?? MAX_FEVER_ALERT_C);
        const clamped = Number.isFinite(rawTemp)
            ? Math.min(MAX_FEVER_ALERT_C, Math.max(35, rawTemp))
            : MAX_FEVER_ALERT_C;
        setFeverAlertTemp(String(clamped));
    }, [me]);

    const clampFeverTemp = (value: string) => {
        const parsed = Number(value);
        if (!Number.isFinite(parsed)) return MAX_FEVER_ALERT_C;
        return Math.min(MAX_FEVER_ALERT_C, Math.max(35, Number(parsed.toFixed(1))));
    };

    const saveMutation = useMutation({
        mutationFn: async (payload: ProfilePayload) => {
            const { data } = await api.patch("/auth/me", payload);
            return data;
        },
        onSuccess: async () => {
            setSavedBanner(true);
            toast.success("Saved");
            await queryClient.invalidateQueries({ queryKey: ["me"] });
        },
        onError: (err: any) => {
            setSavedBanner(false);
            const msg =
                err?.response?.data?.detail || "Could not save profile changes.";
            toast.error(msg);
        },
    });

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        setSavedBanner(false);

        const safeTemp = clampFeverTemp(feverAlertTemp);
        setFeverAlertTemp(String(safeTemp));

        saveMutation.mutate({
            name: fullName.trim() || null,
            city: city.trim(),
            clinic_phone: clinicPhone.trim(),
            caregiver_name: caregiverName.trim(),
            caregiver_email: caregiverEmail.trim(),
            fever_alert_c: safeTemp,
        });
    };

    const handleLogout = () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem("token");
        queryClient.clear();
        navigate("/login", { replace: true });
    };

    const email = (me as Record<string, unknown> | undefined)?.email as
        | string
        | undefined;

    return (
        <div className="relative min-h-screen overflow-x-clip bg-slate-50 bg-medical-cross px-4 py-8 text-slate-900 sm:px-6">

            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-32 -left-32 h-[26rem] w-[26rem] rounded-full bg-teal-300/30 blur-3xl" />
                <div className="absolute -bottom-32 -right-32 h-[26rem] w-[26rem] rounded-full bg-sky-300/30 blur-3xl" />
            </div>

            <div className="mx-auto max-w-4xl space-y-6">
               
                <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/80 px-5 py-3 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <Link
                            to="/home"
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-[3px_3px_0_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
                        </Link>
                        <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-900 bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-[2px_2px_0_#0f172a]">
                <Activity className="h-4 w-4" />
              </span>
                            <span className="text-sm font-extrabold tracking-tight">
                Profile &amp; Care Team
              </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-white px-4 py-1.5 text-xs font-bold text-red-700 shadow-[3px_3px_0_#0f172a] -rotate-1 hover:rotate-0 hover:bg-red-50 transition-all cursor-pointer"
                    >
                        <LogOut className="h-3.5 w-3.5" /> Log out
                    </button>
                </header>

              
                <div className="rounded-3xl border border-white/80 bg-white/60 p-3 shadow-[0_12px_40px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-4">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 rounded-2xl border-2 border-slate-900 bg-white p-6 shadow-[6px_6px_0_#0f172a] sm:p-7"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                    Your settings
                                </h1>
                                <p className="mt-1 text-sm text-slate-500">
                                    Keep your clinic contact and fever threshold up to date.
                                </p>
                            </div>

                            {savedBanner && (
                                <div
                                    role="status"
                                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-emerald-700 bg-emerald-50 px-3.5 py-1 text-xs font-extrabold text-emerald-800 shadow-[2px_2px_0_#0f172a]"
                                >
                                    <CheckCircle2 className="h-4 w-4" /> Saved
                                </div>
                            )}
                        </div>

                        {isLoading ? (
                            <div className="py-10 text-center text-sm font-medium text-slate-500">
                                Loading your profile...
                            </div>
                        ) : (
                            <>
                                
                                <section className="space-y-3.5">
                                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                        <User className="h-4 w-4" /> About you
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="full-name"
                                                className="block text-xs font-bold text-slate-700"
                                            >
                                                Name
                                            </label>
                                            <input
                                                id="full-name"
                                                type="text"
                                                required
                                                value={fullName}
                                                onChange={(e) => {
                                                    setSavedBanner(false);
                                                    setFullName(e.target.value);
                                                }}
                                                placeholder="Your full name"
                                                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="city"
                                                className="block text-xs font-bold text-slate-700"
                                            >
                                                City (for weather later)
                                            </label>
                                            <div className="relative">
                                                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    id="city"
                                                    type="text"
                                                    value={city}
                                                    onChange={(e) => {
                                                        setSavedBanner(false);
                                                        setCity(e.target.value);
                                                    }}
                                                    placeholder="e.g. Lagos"
                                                    className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="email"
                                            className="block text-xs font-bold text-slate-700"
                                        >
                                            Email
                                        </label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="email"
                                                type="email"
                                                readOnly
                                                disabled
                                                value={email ?? ""}
                                                className="w-full cursor-not-allowed rounded-xl border-2 border-slate-200 bg-slate-100 py-2.5 pl-9 pr-3.5 text-sm font-medium text-slate-500"
                                            />
                                        </div>
                                    </div>
                                </section>

                               
                                <section className="space-y-3.5 border-t border-slate-200 pt-5">
                                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                        <Users className="h-4 w-4" /> Care team
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="clinic-phone"
                                            className="block text-xs font-bold text-slate-700"
                                        >
                                            Clinic phone
                                        </label>
                                        <div className="relative">
                                            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="clinic-phone"
                                                type="tel"
                                                value={clinicPhone}
                                                onChange={(e) => {
                                                    setSavedBanner(false);
                                                    setClinicPhone(e.target.value);
                                                }}
                                                placeholder="e.g. +234 800 000 0000"
                                                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="caregiver-name"
                                                className="block text-xs font-bold text-slate-700"
                                            >
                                                Caregiver name
                                            </label>
                                            <input
                                                id="caregiver-name"
                                                type="text"
                                                value={caregiverName}
                                                onChange={(e) => {
                                                    setSavedBanner(false);
                                                    setCaregiverName(e.target.value);
                                                }}
                                                placeholder="Caregiver full name"
                                                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="caregiver-email"
                                                className="block text-xs font-bold text-slate-700"
                                            >
                                                Caregiver email
                                            </label>
                                            <input
                                                id="caregiver-email"
                                                type="email"
                                                value={caregiverEmail}
                                                onChange={(e) => {
                                                    setSavedBanner(false);
                                                    setCaregiverEmail(e.target.value);
                                                }}
                                                placeholder="caregiver@example.com"
                                                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <p className="text-xs font-medium text-slate-500">
                                        Email alerts are sent automatically to your caregiver when your temperature exceeds the fever alert threshold.
                                    </p>
                                </section>


                                <section className="space-y-3 border-t border-slate-200 pt-5">
                                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                        <ShieldAlert className="h-4 w-4" /> Health
                                    </div>

                                    <div className="max-w-xs space-y-1.5">
                                        <label
                                            htmlFor="fever-alert-temp"
                                            className="block text-xs font-bold text-slate-700"
                                        >
                                            Fever alert temperature (°C)
                                        </label>
                                        <input
                                            id="fever-alert-temp"
                                            type="number"
                                            step="0.1"
                                            min={35}
                                            max={MAX_FEVER_ALERT_C}
                                            value={feverAlertTemp}
                                            onChange={(e) => {
                                                setSavedBanner(false);
                                                setFeverAlertTemp(e.target.value);
                                            }}
                                            onBlur={() =>
                                                setFeverAlertTemp(String(clampFeverTemp(feverAlertTemp)))
                                            }
                                            className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                                        />
                                        <p className="text-xs text-slate-500">
                                            Default is 38°C. Capped at 38°C because higher thresholds are ignored.
                                        </p>
                                    </div>
                                </section>

                               
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-4 py-3 text-sm font-bold text-red-700 shadow-[3px_3px_0_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
                                    >
                                        <LogOut className="h-4 w-4" /> Log out
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saveMutation.isPending}
                                        className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-gradient-to-r from-teal-600 to-sky-600 px-6 py-3 text-sm font-extrabold text-white shadow-[5px_5px_0_#0f172a] -rotate-[0.5deg] hover:rotate-0 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-60 transition-all cursor-pointer"
                                    >
                                        <Save className="h-4 w-4" />
                                        {saveMutation.isPending ? "Saving..." : "Save changes"}
                                    </button>
                                </div>
                            </>
                        )}
                    </form>
              
                </div>
                <ChemoCycleCard/>
            </div>
        </div>
    );
}