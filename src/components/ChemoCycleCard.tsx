import { useState, type SubmitEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Pill, Plus, StickyNote } from "lucide-react";
import { toast } from "react-hot-toast"; // swap if you use a different toast library
import { api } from "../lib/api";

type ChemoCycle = {
  id: string;
  cycle_num: number;
  drug_plan: string;
  started_on: string; 
  notes?: string | null;
};

type CreateCyclePayload = {
  cycle_num: number;
  drug_plan: string;
  started_on: string;
  notes?: string | null;
};

function formatShortDate(isoDate: string) {
 
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function getTodayISO(){
    const now =  new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0")
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function ChemoCycleCard() {
  const queryClient = useQueryClient();

  const [cycleNum, setCycleNum] = useState("");
  const [drugPlan, setDrugPlan] = useState("");
  const [startedOn, setStartedOn] = useState("");
  const [notes, setNotes] = useState("");

  const { data: cycles = [], isLoading, isError } = useQuery({
    queryKey: ["cycles"],
    queryFn: async () => {
      const { data } = await api.get<ChemoCycle[]>("/cycles");
      return data;
    },
    enabled: navigator.onLine,
  });
  const today =getTodayISO();
  const latestCycle =cycles.find((c) => c.started_on <= today) ?? null;

  const createCycle = useMutation({
    mutationFn: async (payload: CreateCyclePayload) => {
      const { data } = await api.post<ChemoCycle>("/cycles", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cycles"] });
      setCycleNum("");
      setDrugPlan("");
      setStartedOn("");
      setNotes("");
      toast.success("Cycle saved");
    },
    onError: () => {
      toast.error("Could not save cycle. Please try again.");
    },
  });

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!cycleNum || !drugPlan.trim() || !startedOn) return;

    createCycle.mutate({
      cycle_num: Number(cycleNum),
      drug_plan: drugPlan.trim(),
      started_on: startedOn,
      notes: notes.trim() || null,
    });
  }

  return (
    <section className="rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-[5px_5px_0_#0f172a]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-slate-900 bg-indigo-100 text-indigo-800">
          <Pill className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-sm font-extrabold text-slate-900">
            Current chemo cycle
          </h2>
          <p className="text-xs text-slate-500">
            Helps your doctor group symptoms across treatment rounds
          </p>
        </div>
      </div>

      
      <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5">
        {isLoading ? (
          <p className="text-xs font-semibold text-slate-500">
            Loading current cycle...
          </p>
        ) : isError ? (
          <p className="text-xs font-semibold text-red-700">
            Could not load cycles right now.
          </p>
        ) : latestCycle ? (
          <div className="space-y-1">
            <p className="text-sm font-bold text-indigo-950">
              Cycle {latestCycle.cycle_num} · {latestCycle.drug_plan} · started{" "}
              {formatShortDate(latestCycle.started_on)}
            </p>
            {latestCycle.notes && (
              <p className="flex items-start gap-1.5 text-xs text-indigo-900/80">
                <StickyNote className="mt-0.5 h-3 w-3 shrink-0" />
                {latestCycle.notes}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm font-semibold text-slate-600">
            No cycle added yet
          </p>
        )}
      </div>
      {/* Add new cycle form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="cycle_num"
              className="mb-1 block text-xs font-bold text-slate-700"
            >
              Cycle number *
            </label>
            <input
              id="cycle_num"
              type="number"
              min={1}
              required
              placeholder="e.g. 1"
              value={cycleNum}
              onChange={(e) => setCycleNum(e.target.value)}
              className="w-full rounded-xl border-2 border-slate-900 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="drug_plan"
              className="mb-1 block text-xs font-bold text-slate-700"
            >
              Treatment plan *
            </label>
            <input
              id="drug_plan"
              type="text"
              required
              placeholder="e.g. FOLFOX"
              value={drugPlan}
              onChange={(e) => setDrugPlan(e.target.value)}
              className="w-full rounded-xl border-2 border-slate-900 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="started_on"
              className="mb-1 block text-xs font-bold text-slate-700"
            >
              Start date *
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="started_on"
                type="date"
                required
                value={startedOn}
                onChange={(e) => setStartedOn(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-900 bg-white py-2 pl-9 pr-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cycle_notes"
              className="mb-1 block text-xs font-bold text-slate-700"
            >
              Notes <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="cycle_notes"
              type="text"
              placeholder="e.g. Reduced dose, infusion at 9am"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border-2 border-slate-900 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={createCycle.isPending}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-[3px_3px_0_#0f172a] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            {createCycle.isPending ? "Saving..." : "Save cycle"}
          </button>
        </div>
      </form>
    </section>
  );
}