import { Activity } from "lucide-react";
import {Link} from "react-router";
export function Navbar({ onStart }: { onStart: () => void }) {
    return (
        <header className="sticky top-4 z-50 px-4">
            <div className="mx-auto flex max-w-5xl items-center justify-between rounded-full border border-white/80 bg-white/85 px-4 py-2.5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-md sm:px-6">

                <a href="#" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-sm">
            <Activity className="h-4 w-4" />
          </span>
                    <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Frost<span className="text-teal-600">Guard</span>
          </span>
                </a>


                <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
                    <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
                    <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How it Works</a>
                    <a href="#timeline" className="hover:text-slate-900 transition-colors">Timeline</a>
                </nav>


                <div className="flex items-center gap-4">
                    <div className="hidden h-5 w-px bg-slate-200 sm:block" />
                    <Link
                        to="/login"
                        className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline-block"
                    >
                        Login
                    </Link>
                   <Link to="/login"> <button
                       onClick={onStart}
                       className="rounded-full border-2 border-slate-900 bg-gradient-to-r
                       from-teal-600 to-sky-600 px-5 py-2 text-sm font-semibold text-white shadow-[3px_3px_0_#0f172a] -rotate-1 hover:rotate-0 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all cursor-pointer"
                   >
                       Get Started
                   </button></Link>
                </div>
            </div>
        </header>
    );
}