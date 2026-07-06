import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { generatePlan, uploadPDF } from "../services/api";

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -24 },
};

const MotionMain = motion.main;
const MotionDiv = motion.div;
const MotionForm = motion.form;
const MotionButton = motion.button;

function Upload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [days, setDays] = useState(7);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!file) {
      setError("Choose a PDF before generating your plan.");
      return;
    }

    if (Number(days) < 1 || Number(days) > 30) {
      setError("Choose a timeline between 1 and 30 days.");
      return;
    }

    try {
      setIsGenerating(true);
      const formData = new FormData();
      formData.append("pdf", file);

      const uploadResponse = await uploadPDF(formData);
      const filePath =
        uploadResponse.data?.filePath || uploadResponse.data?.data?.filePath;

      if (!filePath) {
        throw new Error("The PDF uploaded, but no file path came back.");
      }

      const planResponse = await generatePlan({
        filePath,
        days: Number(days),
      });

      const planId =
        planResponse.data?.data?.planId ||
        planResponse.data?.planId ||
        planResponse.data?.id;

      if (!planId) {
        throw new Error("Your plan was created, but no plan ID came back.");
      }

      navigate(`/plan/${planId}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while creating your plan.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <MotionMain
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50"
    >
      <MotionDiv
        aria-hidden="true"
        animate={{ y: [0, -16, 0], rotate: [0, 4, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-8 top-24 hidden h-16 w-16 rounded-lg border border-indigo-200 bg-white/50 shadow-xl backdrop-blur-lg lg:block"
      />
      <MotionDiv
        aria-hidden="true"
        animate={{ y: [0, 18, 0], rotate: [0, -6, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-12 left-1/3 hidden h-20 w-20 rounded-2xl border border-emerald-200 bg-emerald-100/50 shadow-xl backdrop-blur-lg lg:block"
      />
      <MotionDiv
        aria-hidden="true"
        animate={{ x: [0, 14, 0], y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-12 top-14 hidden h-14 w-28 rounded-lg border border-white/40 bg-white/20 shadow-xl backdrop-blur-lg lg:block"
      />

      <section className="relative z-10 mx-auto grid min-h-screen w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:px-10">
        <MotionDiv
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.12, duration: 0.55 }}
          className="space-y-8"
        >
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-xl">
                <BrainCircuit className="h-6 w-6" />
              </div>
              <span className="text-lg font-black tracking-tight text-slate-950">
                AISP
              </span>
            </div>
            <MotionButton
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-lg transition-all duration-300 hover:scale-105 hover:border-indigo-200 hover:text-indigo-700"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </MotionButton>
          </nav>

          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-indigo-100 bg-white px-4 py-2 text-sm font-bold text-indigo-700 shadow-lg">
              <Sparkles className="h-4 w-4" />
              AI Study Planner
            </div>
            <h1 className="text-5xl font-black leading-tight tracking-normal text-slate-950 sm:text-6xl lg:text-7xl">
              Turn PDFs into focused study days.
            </h1>
            <p className="max-w-xl text-lg leading-8 text-slate-600">
              Upload your material, choose your timeline, and get a structured
              day-by-day plan ready for deep work.
            </p>
          </div>

          <MotionForm
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.55 }}
            className="max-w-xl rounded-2xl border border-white/50 bg-white/30 p-5 shadow-xl backdrop-blur-lg sm:p-6"
          >
            <div className="space-y-5">
              <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-white/60 px-5 py-8 text-center shadow-lg transition-all duration-300 hover:scale-105 hover:border-indigo-400 hover:bg-indigo-50/80">
                <input
                  type="file"
                  accept="application/pdf"
                  className="sr-only"
                  onChange={(event) => setFile(event.target.files?.[0] || null)}
                />
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-xl transition-all duration-300 group-hover:scale-105">
                  <UploadCloud className="h-7 w-7" />
                </div>
                <span className="text-base font-extrabold text-slate-950">
                  {file ? file.name : "Choose your PDF"}
                </span>
                <span className="mt-2 text-sm text-slate-500">
                  PDF files up to 10MB work best
                </span>
              </label>

              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <label className="rounded-2xl border border-white/70 bg-white/60 p-4 shadow-lg">
                  <span className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
                    <CalendarDays className="h-4 w-4 text-indigo-600" />
                    Study timeline
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={days}
                    onChange={(event) => setDays(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-lg font-extrabold text-slate-950 outline-none transition-all duration-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                  />
                </label>

                <div className="flex items-end">
                  <MotionButton
                    type="submit"
                    disabled={isGenerating}
                    whileHover={{ scale: isGenerating ? 1 : 1.04 }}
                    whileTap={{ scale: isGenerating ? 1 : 0.98 }}
                    className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4 font-extrabold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isGenerating ? "Generating..." : "Generate Plan"}
                    <ArrowRight className="h-5 w-5" />
                  </MotionButton>
                </div>
              </div>

              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                  {error}
                </div>
              )}
            </div>
          </MotionForm>
        </MotionDiv>

        <MotionDiv
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.18, duration: 0.6 }}
          className="relative min-h-[560px] overflow-hidden rounded-2xl bg-slate-950 shadow-xl lg:min-h-[720px]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(15,23,42,0.92)_0%,rgba(15,23,42,0.78)_42%,rgba(79,70,229,0.1)_42%,rgba(147,51,234,0.15)_100%)]" />

          <div className="relative flex h-full min-h-[560px] flex-col justify-between p-6 text-white sm:p-8 lg:min-h-[720px]">
            <div className="flex justify-end">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-extrabold text-slate-950 shadow-xl">
                <BarChart3 className="h-4 w-4 text-indigo-600" />
                Track Progress
              </div>
            </div>

            <div className="mx-auto w-full max-w-md space-y-5">
              <MotionDiv
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-2xl border border-white/20 bg-white/20 p-5 shadow-xl backdrop-blur-lg"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-white/70">Today</p>
                    <h2 className="text-2xl font-black tracking-normal">
                      Neural Networks
                    </h2>
                  </div>
                  <FileText className="h-8 w-8 text-emerald-200" />
                </div>
                <div className="space-y-3">
                  {["Read core chapter", "Summarize concepts", "Solve recall quiz"].map(
                    (task) => (
                      <div
                        key={task}
                        className="flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3"
                      >
                        <CheckCircle2 className="h-5 w-5 text-emerald-200" />
                        <span className="text-sm font-semibold">{task}</span>
                      </div>
                    ),
                  )}
                </div>
              </MotionDiv>

              <MotionDiv
                animate={{ y: [0, 14, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="ml-auto w-4/5 rounded-2xl border border-white/20 bg-slate-950/45 p-5 shadow-xl backdrop-blur-lg"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-white/70">
                    Plan health
                  </span>
                  <span className="rounded-2xl bg-emerald-300 px-3 py-1 text-xs font-black text-slate-950">
                    72%
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-2xl bg-white/20">
                  <div className="h-full w-3/4 rounded-2xl bg-emerald-300" />
                </div>
              </MotionDiv>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                ["30", "days max"],
                ["PDF", "input"],
                ["AI", "planner"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/15 bg-white/10 px-3 py-4 shadow-xl backdrop-blur-lg"
                >
                  <p className="text-2xl font-black">{value}</p>
                  <p className="text-xs font-bold uppercase tracking-normal text-white/60">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </MotionDiv>
      </section>
    </MotionMain>
  );
}

export default Upload;
