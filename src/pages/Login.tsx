import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { Activity, ArrowLeft, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import toast from "react-hot-toast";
import {login, register} from "../lib/authApi.ts";
import { setToken } from "../lib/api";

export default function Login() {
    const navigate = useNavigate();
    const [mode, setMode] = useState<"login" | "register">("login");
    const [showPassword, setShowPassword] = useState(false);

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const authMutation = useMutation({
        mutationFn: async () => {
            if (mode === "login") return login(email, password);
            return register({ full_name: fullName, email, password });
        },
        onSuccess: (data) => {
            setToken(data.access_token);
            toast.success(mode === "login" ? "Welcome back!" : "Account created!");
            navigate("/home");
        },
        onError: (err: any) => {
            const msg =
                err?.response?.data?.detail || "Could not sign in. Check your details.";
            toast.error(msg);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        authMutation.mutate();
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 bg-medical-cross px-4 py-10">
            {/* Corner radial glows */}
            <div className="pointer-events-none fixed inset-0 -z-10">
                <div className="absolute -top-28 -left-28 h-96 w-96 rounded-full bg-teal-300/35 blur-3xl" />
                <div className="absolute -bottom-28 -right-28 h-96 w-96 rounded-full bg-sky-300/35 blur-3xl" />
            </div>

            {/* Back to landing */}
            <Link
                to="/"
                className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-[3px_3px_0_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
            >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Link>

            {/* Glass outer frame + hard-shadow card */}
            <div className="w-full max-w-md rounded-3xl border border-white/80 bg-white/55 p-3 shadow-[0_12px_40px_rgba(15,23,42,0.08)] backdrop-blur-md">
                <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 shadow-[6px_6px_0_#0f172a]">
                    {/* Brand + segmented tab switch */}
                    <div className="mb-6 flex items-center justify-between gap-3">
                        <div className="inline-flex rounded-full border-2 border-slate-900 bg-slate-100 p-1">
                            <button
                                type="button"
                                onClick={() => setMode("login")}
                                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                                    mode === "login"
                                        ? "bg-teal-700 text-white shadow-[2px_2px_0_#0f172a]"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                Sign in
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode("register")}
                                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                                    mode === "register"
                                        ? "bg-teal-700 text-white shadow-[2px_2px_0_#0f172a]"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                Sign up
                            </button>
                        </div>

                        <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-[2px_2px_0_#0f172a]">
              <Activity className="h-4 w-4" />
            </span>
                    </div>

                    <div className="mb-5">
                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                            {mode === "login" ? "Welcome back" : "Create your account"}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {mode === "login"
                                ? "Sign in to access your FrostGuard check-ins."
                                : "Set up once, then report symptoms by speaking."}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-3.5">
                        {mode === "register" && (
                            <div className="relative">
                                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Full name"
                                    className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none transition-colors"
                                />
                            </div>
                        )}

                        <div className="relative">
                            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none transition-colors"
                            />
                        </div>

                        <div className="relative">
                            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Password"
                                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-3 pl-10 pr-11 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none transition-colors"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label="Toggle password"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={authMutation.isPending}
                            className="mt-2 w-full rounded-xl border-2 border-slate-900 bg-gradient-to-r from-teal-600 to-sky-600 py-3 text-sm font-bold text-white shadow-[4px_4px_0_#0f172a] -rotate-[0.5deg] hover:rotate-0 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:opacity-60 transition-all cursor-pointer"
                        >
                            {authMutation.isPending
                                ? "Please wait..."
                                : mode === "login"
                                    ? "Sign in"
                                    : "Create an account"}
                        </button>
                    </form>

                    <p className="mt-5 text-center text-xs text-slate-500">
                        Your health logs stay private and encrypted inside your account.
                    </p>
                </div>
            </div>
        </div>
    );
}