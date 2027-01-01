import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CloudSnow, Sun, ThermometerSnowflake, Eye } from "lucide-react";
import { api } from "../lib/api";

export interface WeatherResponse {
  city: string;
  temp_c: number;
  feels_like_c: number;
  is_cold_alert: boolean;
  banner_msg: string;
  tips?: string[];
  is_preview?: boolean;
}

interface WeatherCardProps {
  city?: string | null;
  hasNumbnessOrOxaliplatin?: boolean;
  isDryOrDusty?: boolean;
}

const COLD_PREVIEW_FALLBACK: WeatherResponse = {
  city: "Owerri",
  temp_c: 12,
  feels_like_c: 10,
  is_cold_alert: true,
  banner_msg: "It's cold. Wear gloves and avoid touching cold things.",
  tips: ["Dress in warm layers.", "Use moisturiser and lip balm."],
  is_preview: true,
};

export function WeatherCard({
  city,
  hasNumbnessOrOxaliplatin = false,
  isDryOrDusty = false,
}: WeatherCardProps) {
  const [previewCold, setPreviewCold] = useState(false);
  const normalizedCity = city?.trim() || undefined;

  const { data, isLoading, isError } = useQuery<WeatherResponse>({
    queryKey: ["weather", normalizedCity ?? "default", previewCold],
    queryFn: async () => {
      if (previewCold) {
        try {
          const { data: res } = await api.get("/weather", {
            params: {
              ...(normalizedCity ? { city: normalizedCity } : {}),
              preview_cold: true,
            },
          });
          return res;
        } catch {
          return {
            ...COLD_PREVIEW_FALLBACK,
            city: normalizedCity || COLD_PREVIEW_FALLBACK.city,
          };
        }
      }

      const { data: res } = await api.get("/weather", {
        params: normalizedCity ? { city: normalizedCity } : undefined,
      });
      return res;
    },
    staleTime: 1000 * 60 * 30,
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="rounded-xl border-2 border-slate-900 bg-white p-4 shadow-[4px_4px_0px_#0f172a]">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Weather advisory
        </p>
        <p className="mt-1 text-sm text-slate-600">Loading local forecast…</p>
      </div>
    );
  }

  if (isError || !data) {
    return null;
  }

  const isCold = data.is_cold_alert;
  const isPreview = Boolean(data.is_preview || previewCold);

  // Build personalized "What this means for me" tips
  const personalTips: string[] = [];

  if (hasNumbnessOrOxaliplatin) {
    personalTips.push(
      "Wear gloves, including for the fridge, and avoid cold drinks if they hurt. Check water temperature carefully."
    );
  }

  if (isCold) {
    personalTips.push(
      "Dress in layers. Feeling cold? Take your temperature, as chills can mean infection."
    );
  } else {
    personalTips.push(
      "Feeling cold or shivery even on a mild day? Take your temperature, as chills can mean infection."
    );
  }

  if (isDryOrDusty) {
    personalTips.push(
      "Moisturise, use lip balm, and consider a mask outdoors."
    );
  }

  // Merge backend tips without duplicates
  const allTips = Array.from(new Set([...(data.tips ?? []), ...personalTips]));

  return (
    <section
      aria-label="Weather advisory"
      className={`rounded-xl border-2 border-slate-900 p-4 shadow-[4px_4px_0px_#0f172a] ${
        isCold ? "bg-sky-50" : "bg-white"
      }`}
    >
      {/* Top bar: city, temp, status badge, preview toggle */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg border-2 border-slate-900 ${
              isCold ? "bg-sky-200 text-slate-900" : "bg-amber-100 text-slate-900"
            }`}
          >
            {isCold ? (
                <CloudSnow className="h-5 w-5" />
            ) : (
              <Sun className="h-5 w-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {data.city}
              </p>
              {isPreview && (
                <span className="inline-flex items-center gap-1 rounded border border-slate-900 bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-900">
                  <Eye className="h-3 w-3" />
                  Preview
                </span>
              )}
            </div>
            <p className="text-lg font-extrabold leading-tight text-slate-900">
              {Number(data.temp_c).toFixed(1)}°C
              <span className="ml-2 text-xs font-semibold text-slate-600">
                Feels like {Number(data.feels_like_c).toFixed(1)}°C
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewCold((prev) => !prev)}
            aria-pressed={previewCold}
            className={`inline-flex items-center gap-1.5 rounded-md border-2 border-slate-900 px-2.5 py-1 text-xs font-bold transition ${
              previewCold
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-900 hover:bg-slate-100"
            }`}
          >
            <ThermometerSnowflake className="h-3.5 w-3.5" />
            {previewCold ? "Exit preview" : "Preview cold day"}
          </button>

          <span
            className={`rounded-md border-2 border-slate-900 px-2 py-1 text-xs font-bold uppercase ${
              isCold
                ? "bg-sky-300 text-slate-950"
                : "bg-emerald-100 text-emerald-900"
            }`}
          >
            {isCold ? "Cold Alert" : "Clear"}
          </span>
        </div>
      </div>

      {/* Main banner message */}
      <p
        className={`mt-3 text-sm font-semibold ${
          isCold ? "text-sky-950" : "text-slate-800"
        }`}
      >
        {data.banner_msg}
      </p>

      {/* Personalized tips */}
      {allTips.length > 0 && (
        <div className="mt-3 rounded-lg border-2 border-slate-900/15 bg-white/80 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
            What this means for you
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-slate-700">
            {allTips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}