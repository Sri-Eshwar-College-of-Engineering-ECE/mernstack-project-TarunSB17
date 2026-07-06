import { motion } from "framer-motion";
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPlan, updateProgress } from "../services/api";

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -24 },
};

const MotionMain = motion.main;
const MotionDiv = motion.div;
const MotionArticle = motion.article;

const getPlanPayload = (response) => response.data?.data || response.data || {};

const cleanTask = (task) =>
  String(task || "").replace(/^Day\s+\d+\s*:\s*/i, "").trim();

function Plan() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        setIsLoading(true);
        const response = await getPlan(id);
        const payload = getPlanPayload(response);
        setPlan(payload);
        setProgress(Number(payload.progress || 0));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "We could not find that study plan right now.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlan();
  }, [id]);

  const dailyPlan = useMemo(() => {
    if (!plan?.dailyPlan) return [];
    return Array.isArray(plan.dailyPlan) ? plan.dailyPlan : [];
  }, [plan]);

  const daysCount = plan?.days || dailyPlan.length || 0;

  const saveProgress = async (value = progress) => {
    try {
      setStatus("Saving...");
      const numericValue = Number(value);
      await updateProgress(id, numericValue);
      setPlan((current) =>
        current ? { ...current, progress: numericValue } : current,
      );
      setStatus("Saved");
    } catch (err) {
      setStatus("");
      setError(
        err.response?.data?.message || "Progress could not be updated.",
      );
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-indigo-50 px-5">
        <div className="rounded-2xl border border-white/60 bg-white/30 p-8 text-center shadow-xl backdrop-blur-lg">
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-2xl border-4 border-indigo-200 border-t-indigo-600" />
          <p className="font-bold text-slate-700">Loading your study plan...</p>
        </div>
      </main>
    );
  }

  if (error && !plan) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-indigo-50 px-5">
        <div className="max-w-md rounded-2xl border border-rose-100 bg-white/70 p-8 text-center shadow-xl backdrop-blur-lg">
          <p className="mb-6 font-bold text-rose-700">{error}</p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-3 font-extrabold text-white shadow-xl transition-all duration-300 hover:scale-105"
          >
            <LayoutDashboard className="h-5 w-5" />
            Open Dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <MotionMain
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.42, ease: "easeOut" }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 px-5 py-8 sm:px-8"
    >
      <section className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-lg transition-all duration-300 hover:scale-105 hover:border-indigo-200 hover:text-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            New Plan
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex w-fit items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-sm font-bold text-white shadow-xl transition-all duration-300 hover:scale-105"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </header>

        <MotionDiv
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-8 overflow-hidden rounded-2xl bg-slate-950 shadow-xl"
        >
          <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6 p-6 text-white sm:p-8 lg:p-10">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 text-sm font-bold text-indigo-100 backdrop-blur-lg">
                <BarChart3 className="h-4 w-4" />
                Study Plan
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-normal sm:text-5xl">
                  Study Plan
                </h1>
                <p className="mt-3 max-w-2xl text-slate-300">
                  Keep the pace visible, update your progress, and move through
                  each day with a clear next step.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-lg">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-300">
                    <CalendarDays className="h-4 w-4 text-emerald-300" />
                    Days
                  </div>
                  <p className="text-3xl font-black">{daysCount}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-lg">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                    Progress
                  </div>
                  <p className="text-3xl font-black">{progress}%</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 sm:p-8 lg:p-10">
              <div className="rounded-2xl border border-white/30 bg-white/30 p-5 shadow-xl backdrop-blur-lg">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white/75">Completion</p>
                    <p className="text-4xl font-black text-white">{progress}%</p>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-indigo-700 shadow-xl">
                    <BarChart3 className="h-7 w-7" />
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(event) => {
                    setError("");
                    setStatus("");
                    setProgress(Number(event.target.value));
                  }}
                  onMouseUp={(event) => saveProgress(event.currentTarget.value)}
                  onTouchEnd={(event) => saveProgress(event.currentTarget.value)}
                  onBlur={(event) => saveProgress(event.currentTarget.value)}
                  className="h-3 w-full cursor-pointer appearance-none rounded-2xl bg-white/40 accent-emerald-300 transition-all duration-300"
                />
                <div className="mt-4 flex items-center justify-between text-sm font-bold text-white/80">
                  <span>0%</span>
                  <span>{status || "Slide to update"}</span>
                  <span>100%</span>
                </div>
                {error && (
                  <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
                    {error}
                  </p>
                )}
              </div>
            </div>
          </div>
        </MotionDiv>

        <div className="grid gap-4">
          {dailyPlan.map((task, index) => (
            <MotionArticle
              key={`${task}-${index}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.35 }}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xl transition-all duration-300 hover:scale-105 hover:border-indigo-200"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-lg font-black text-white shadow-xl">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-500">
                    <Clock3 className="h-4 w-4 text-indigo-600" />
                    Day {index + 1}
                  </div>
                  <p className="text-lg font-bold leading-8 text-slate-900">
                    {cleanTask(task)}
                  </p>
                </div>
              </div>
            </MotionArticle>
          ))}
        </div>
      </section>
    </MotionMain>
  );
}

export default Plan;
