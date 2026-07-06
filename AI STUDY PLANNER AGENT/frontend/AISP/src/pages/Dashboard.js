import { motion } from "framer-motion";
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  Eye,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deletePlan, getPlans } from "../services/api";

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -24 },
};

const MotionMain = motion.main;
const MotionDiv = motion.div;
const MotionArticle = motion.article;
const MotionButton = motion.button;

const getPlansPayload = (response) => {
  const payload = response.data?.data || response.data || [];
  return Array.isArray(payload) ? payload : [];
};

const progressWidthClass = (progress) => {
  if (progress >= 100) return "w-full";
  if (progress >= 90) return "w-11/12";
  if (progress >= 80) return "w-5/6";
  if (progress >= 70) return "w-3/4";
  if (progress >= 60) return "w-2/3";
  if (progress >= 50) return "w-1/2";
  if (progress >= 40) return "w-5/12";
  if (progress >= 30) return "w-1/3";
  if (progress >= 20) return "w-1/4";
  if (progress >= 10) return "w-1/6";
  if (progress > 0) return "w-1/12";
  return "w-0";
};

function Dashboard() {
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      const response = await getPlans();
      setPlans(getPlansPayload(response));
    } catch (err) {
      setError(
        err.response?.data?.message || "Plans could not be loaded right now.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleDelete = async (planId) => {
    const confirmed = window.confirm("Delete this study plan?");
    if (!confirmed) return;

    try {
      await deletePlan(planId);
      setPlans((currentPlans) =>
        currentPlans.filter((plan) => (plan.planId || plan._id) !== planId),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Plan could not be deleted.");
    }
  };

  return (
    <MotionMain
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.42, ease: "easeOut" }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 px-5 py-8 sm:px-8"
    >
      <section className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to="/"
              className="mb-6 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-lg transition-all duration-300 hover:scale-105 hover:border-indigo-200 hover:text-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-sm font-bold text-white shadow-xl">
                <BarChart3 className="h-4 w-4" />
                Dashboard
              </div>
              <h1 className="text-4xl font-black tracking-normal text-slate-950 sm:text-5xl">
                Your study plans
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600">
                Review every timeline, jump back into a plan, or clear out old
                drafts.
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-extrabold text-white shadow-xl transition-all duration-300 hover:scale-105"
          >
            <Plus className="h-5 w-5" />
            New Plan
          </Link>
        </header>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 shadow-lg">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-white/60 bg-white/30 p-8 text-center shadow-xl backdrop-blur-lg">
            <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-2xl border-4 border-indigo-200 border-t-indigo-600" />
            <p className="font-bold text-slate-700">Loading plans...</p>
          </div>
        ) : plans.length === 0 ? (
          <MotionDiv
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-white/60 bg-white/50 p-10 text-center shadow-xl backdrop-blur-lg"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-xl">
              <FileText className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-950">
              No plans yet
            </h2>
            <p className="mx-auto mt-3 max-w-md text-slate-600">
              Start with a PDF and your first study timeline will appear here.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-3 font-extrabold text-white shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Plus className="h-5 w-5" />
              Create Plan
            </Link>
          </MotionDiv>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan, index) => {
              const planId = plan.planId || plan._id || plan.id;
              const progress = Number(plan.progress || 0);
              const totalDays = plan.days || plan.totalDays || 0;

              return (
                <MotionArticle
                  key={planId}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.35 }}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl transition-all duration-300 hover:scale-105 hover:border-indigo-200"
                >
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-xl">
                      <FileText className="h-7 w-7" />
                    </div>
                    <span className="rounded-2xl bg-emerald-50 px-3 py-1 text-sm font-black text-emerald-700">
                      {progress}%
                    </span>
                  </div>

                  <h2 className="text-2xl font-black tracking-normal text-slate-950">
                    Study Plan
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-500">
                        <CalendarDays className="h-4 w-4 text-indigo-600" />
                        Days
                      </div>
                      <p className="text-2xl font-black text-slate-950">
                        {totalDays}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-500">
                        <BarChart3 className="h-4 w-4 text-indigo-600" />
                        Progress
                      </div>
                      <p className="text-2xl font-black text-slate-950">
                        {progress}%
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 h-3 overflow-hidden rounded-2xl bg-slate-100">
                    <div
                      className={`h-full rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-300 ${progressWidthClass(
                        progress,
                      )}`}
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link
                      to={`/plan/${planId}`}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 font-extrabold text-white shadow-xl transition-all duration-300 hover:scale-105"
                    >
                      <Eye className="h-5 w-5" />
                      View
                    </Link>
                    <MotionButton
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleDelete(planId)}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 font-extrabold text-rose-700 shadow-lg transition-all duration-300 hover:scale-105 hover:bg-rose-100"
                    >
                      <Trash2 className="h-5 w-5" />
                      Delete
                    </MotionButton>
                  </div>
                </MotionArticle>
              );
            })}
          </div>
        )}
      </section>
    </MotionMain>
  );
}

export default Dashboard;
