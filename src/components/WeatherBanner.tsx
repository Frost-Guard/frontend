import { Snowflake } from "lucide-react";

export function WeatherBanner({ tempC = 5 }: { tempC?: number }) {
    return (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm shadow-[4px_4px_0_#cbd5e1]">
            <Snowflake className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
            <div>
                <div className="font-semibold text-slate-900">Cold-Snap & Weather Advisory</div>
                <p className="text-slate-600">
                    Cold air can trigger neuropathy & finger pain. Current reading: {tempC}°C — protect hands and log via voice.
                </p>
            </div>
        </div>
    );
}