import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CloudSun, Cpu, Database, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../ui/Button";
import { ROUTES } from "../../utils/constants";

const CROP_MARQUEE = [
  "Rice",
  "Wheat",
  "Maize",
  "Cotton",
  "Coffee",
  "Tomato",
  "Potato",
  "Groundnut",
  "Watermelon",
  "Apple",
  "Onion",
  "Turmeric",
  "Ginger",
  "Chickpea",
];

const CAPABILITIES = [
  {
    num: "01",
    tag: "Climatic Telemetry",
    title: "Seasonal & Climatic Assessment",
    description:
      "Evaluates temperature, relative humidity, and seasonal rainfall alongside real-time OpenWeatherMap geolocation data.",
    icon: CloudSun,
    previewTitle: "Live Climate Telemetry",
    previewItems: [
      { label: "Temperature", value: "21.4°C", pct: 54 },
      { label: "Humidity", value: "82%", pct: 82 },
      { label: "Rainfall", value: "202 mm", pct: 76 },
    ],
  },
  {
    num: "02",
    tag: "Soil Health",
    title: "Soil Nutrient Check",
    description:
      "Compare your Nitrogen (N), Phosphorus (P), Potassium (K), and Soil pH levels against each crop's ideal growing range.",
    icon: Database,
    previewTitle: "NPK & Soil pH Spectrum",
    previewItems: [
      { label: "Nitrogen (N)", value: "90 kg/ha", pct: 70 },
      { label: "Phosphorus (P)", value: "42 kg/ha", pct: 48 },
      { label: "Potassium (K)", value: "43 kg/ha", pct: 45 },
    ],
  },
  {
    num: "03",
    tag: "ML Models",
    title: "Dual-Model Prediction Engine",
    description:
      "Uses balanced soil and weather data with Random Forest and XGBoost classifiers for reliable, season-aware recommendations.",
    icon: Cpu,
    previewTitle: "Classifier Benchmark",
    previewItems: [
      { label: "Random Forest", value: "99.32%", pct: 99 },
      { label: "XGBoost", value: "99.09%", pct: 99 },
      { label: "Supported Crops", value: "27+", pct: 100 },
    ],
  },
  {
    num: "04",
    tag: "Custom Training",
    title: "Custom Dataset Training & Reports",
    description:
      "Upload your own regional CSV dataset to train and compare models, inspect key factors, and download printable HTML reports.",
    icon: FileText,
    previewTitle: "Training & Advisory Output",
    previewItems: [
      { label: "Precision", value: "99.37%", pct: 99 },
      { label: "F1-Score", value: "99.32%", pct: 99 },
      { label: "HTML Export", value: "Ready", pct: 100 },
    ],
  },
];

const SEASONAL_PROFILES = [
  {
    id: "kharif",
    label: "Kharif",
    period: "Monsoon • June – October",
    summary:
      "High monsoon rainfall and warm humidity favor water-intensive crops like Rice when paired with balanced N-P-K and slightly acidic soil.",
    crop: "Rice",
    match: 99,
    bars: [
      { label: "Nitrogen (N)", value: "90 kg/ha", pct: 65 },
      { label: "Phosphorus (P)", value: "42 kg/ha", pct: 48 },
      { label: "Potassium (K)", value: "43 kg/ha", pct: 45 },
      { label: "Soil pH", value: "6.5", pct: 65 },
      { label: "Temperature", value: "21°C", pct: 48 },
      { label: "Humidity", value: "82%", pct: 82 },
      { label: "Rainfall", value: "202 mm", pct: 78 },
    ],
  },
  {
    id: "rabi",
    label: "Rabi",
    period: "Winter • November – March",
    summary:
      "Cooler winter temperatures and moderate moisture suit Wheat and winter cereals with steady nitrogen, phosphorus, and neutral soil pH.",
    crop: "Wheat",
    match: 98,
    bars: [
      { label: "Nitrogen (N)", value: "110 kg/ha", pct: 78 },
      { label: "Phosphorus (P)", value: "50 kg/ha", pct: 56 },
      { label: "Potassium (K)", value: "45 kg/ha", pct: 48 },
      { label: "Soil pH", value: "6.8", pct: 68 },
      { label: "Temperature", value: "16°C", pct: 35 },
      { label: "Humidity", value: "55%", pct: 55 },
      { label: "Rainfall", value: "60 mm", pct: 28 },
    ],
  },
  {
    id: "zaid",
    label: "Zaid",
    period: "Summer • March – June",
    summary:
      "Warm summer temperatures and lower rainfall suit fast-maturing crops like Watermelon with higher potassium and well-drained neutral soil.",
    crop: "Watermelon",
    match: 99,
    bars: [
      { label: "Nitrogen (N)", value: "100 kg/ha", pct: 72 },
      { label: "Phosphorus (P)", value: "15 kg/ha", pct: 25 },
      { label: "Potassium (K)", value: "50 kg/ha", pct: 52 },
      { label: "Soil pH", value: "6.5", pct: 65 },
      { label: "Temperature", value: "26°C", pct: 64 },
      { label: "Humidity", value: "85%", pct: 85 },
      { label: "Rainfall", value: "50 mm", pct: 22 },
    ],
  },
];

const WORKFLOW_CHAPTERS = [
  {
    step: "01",
    path: "agroseason.ai/prediction",
    label: "Step 1 • Inputs",
    title: "Enter Soil & Weather Details",
    description:
      "Enter Nitrogen, Phosphorus, Potassium, and Soil pH alongside temperature, humidity, and rainfall—or pull your local weather automatically.",
    lightImage: "/howItWorks/prediction_light.png",
    darkImage: "/howItWorks/prediction_dark.png",
    alt: "Soil and climatic input parameters",
  },
  {
    step: "02",
    path: "agroseason.ai/pipeline/preprocess",
    label: "Step 2 • Data Prep",
    title: "Validate & Prepare Data",
    description:
      "Your dataset is checked, scaled, and balanced automatically so every crop variety—common or rare—is evaluated fairly.",
    lightImage: "/howItWorks/data_light.png",
    darkImage: "/howItWorks/data_dark.png",
    alt: "Agricultural data preprocessing pipeline",
  },
  {
    step: "03",
    path: "agroseason.ai/training",
    label: "Step 3 • Model Training",
    title: "Train & Compare Models",
    description:
      "Train Random Forest or XGBoost on regional CSV datasets and compare accuracy, precision, recall, and key factors side by side.",
    lightImage: "/howItWorks/Training_light.png",
    darkImage: "/howItWorks/training_dark.png",
    alt: "Random Forest and XGBoost model selection",
  },
  {
    step: "04",
    path: "agroseason.ai/results",
    label: "Step 4 • Results",
    title: "View Crop Advisory Report",
    description:
      "Review your top 3 crop matches, soil check scorecard, growing timeline, and download a formatted HTML report.",
    lightImage: "/howItWorks/result_light.png",
    darkImage: "/howItWorks/result_dark.png",
    alt: "Crop prediction results dashboard",
  },
];

export const Home = () => {
  const [activeSeason, setActiveSeason] = useState(0);
  const [activeCap, setActiveCap] = useState(0);
  const season = SEASONAL_PROFILES[activeSeason];
  const currentCap = CAPABILITIES[activeCap];
  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset = ringCircumference * (1 - season.match / 100);

  return (
    <div className="flex flex-col min-h-screen overflow-x-clip">
      {/* 1. Spacious Editorial Hero */}
      <section className="pt-14 pb-16 lg:pt-20 lg:pb-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.16em] bg-amber-100/80 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-600 dark:bg-amber-400" />
                Agro<span className="text-amber-700 dark:text-amber-400">Season</span> • Smart Crop Advisory
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold tracking-tight leading-[1.06] text-zinc-900 dark:text-white">
                Intelligent Crop Advisory for{" "}
                <span className="text-amber-700 dark:text-amber-400 italic font-bold">
                  Every Season.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">
                Combine your soil nutrients (
                <span className="font-mono-metric font-semibold text-zinc-900 dark:text-zinc-200">
                  N-P-K
                </span>{" "}
                &amp;{" "}
                <span className="font-mono-metric font-semibold text-zinc-900 dark:text-zinc-200">
                  pH
                </span>
                ) with local weather conditions to get accurate, season-ready
                crop recommendations powered by machine learning.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link to={ROUTES.PREDICTION}>
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Button size="lg" className="rounded-full px-8 gap-2">
                      Start Prediction
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </motion.div>
                </Link>
                <Link to={ROUTES.TRAINING}>
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Button variant="outline" size="lg" className="rounded-full px-7">
                      Open Training Lab
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </motion.div>

            {/* Right Layered Photography + Floating Telemetry Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative pb-6 sm:pb-8"
            >
              <div className="group rounded-3xl overflow-hidden border border-zinc-200 dark:border-white/10 shadow-2xl shadow-zinc-950/10 dark:shadow-black/60 bg-zinc-100 dark:bg-zinc-900 aspect-[16/11] relative transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-amber-950/15 dark:hover:shadow-amber-500/10 hover:border-amber-500/30 dark:hover:border-amber-400/25">
                <img
                  src="/images/home.png"
                  alt="Golden harvest agricultural landscape"
                  className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.06] group-hover:brightness-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/55 via-transparent to-transparent transition-opacity duration-500 group-hover:opacity-80" />
              </div>

              {/* Simplified Floating Glass Summary Card */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="sm:absolute sm:bottom-0 sm:left-6 sm:right-6 mt-4 sm:mt-0 rounded-2xl bg-white/90 dark:bg-[#121215]/90 backdrop-blur-xl border border-zinc-200 dark:border-white/15 p-4 sm:p-5 shadow-xl flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-amber-700 dark:bg-amber-500 text-white dark:text-zinc-950 flex items-center justify-center font-mono-metric text-xs font-bold">
                    ML
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      Kharif Example
                    </div>
                    <div className="font-display text-base font-bold text-zinc-900 dark:text-white">
                      Best Match: Rice
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-5 text-right">
                  <div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Inputs
                    </div>
                    <div className="font-mono-metric text-sm font-bold text-zinc-900 dark:text-white">
                      7 Factors
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Crops
                    </div>
                    <div className="font-mono-metric text-sm font-bold text-amber-700 dark:text-amber-400">
                      27+
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Smooth Scrolling Crop Marquee Strip */}
      <div className="border-y border-zinc-200 dark:border-white/10 bg-white dark:bg-[#101013] py-4 overflow-hidden">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="flex items-center gap-8 whitespace-nowrap w-max"
        >
          {[...CROP_MARQUEE, ...CROP_MARQUEE].map((crop, i) => (
            <div key={i} className="flex items-center gap-8">
              <span className="font-display text-sm font-semibold tracking-wide text-zinc-600 dark:text-zinc-400">
                {crop}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-amber-600/70 dark:bg-amber-400/70" />
            </div>
          ))}
        </motion.div>
      </div>

      {/* 2. Interactive Capabilities — Split List + Dynamic Visual Card */}
      <section className="py-24 lg:py-32 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Dynamic Preview Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
                Core Capabilities
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white leading-tight">
                Built for Practical Farming Decisions
              </h2>
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-6 shadow-md">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentCap.num}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-amber-100/80 dark:bg-amber-500/15 text-amber-800 dark:text-amber-400 flex items-center justify-center">
                        <currentCap.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                          {currentCap.tag}
                        </div>
                        <div className="font-display text-base font-bold text-zinc-900 dark:text-white">
                          {currentCap.previewTitle}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-metric text-xs text-zinc-500 dark:text-zinc-400">
                      {currentCap.num}
                    </span>
                  </div>

                  <div className="space-y-3 pt-1">
                    {currentCap.previewItems.map((item, i) => (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-500 dark:text-zinc-400">
                            {item.label}
                          </span>
                          <span className="font-mono-metric font-semibold text-zinc-900 dark:text-white">
                            {item.value}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.pct}%` }}
                            transition={{ duration: 0.45, delay: i * 0.05 }}
                            className="h-full rounded-full bg-amber-700 dark:bg-amber-400"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Interactive List */}
          <div className="lg:col-span-7 divide-y divide-zinc-200 dark:divide-white/10 border-t border-b border-zinc-200 dark:border-white/10">
            {CAPABILITIES.map((item, idx) => {
              const isActive = activeCap === idx;
              return (
                <div
                  key={item.num}
                  onMouseEnter={() => setActiveCap(idx)}
                  onClick={() => setActiveCap(idx)}
                  className="relative py-8 pl-6 pr-2 flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-8 cursor-pointer transition-colors"
                >
                  {isActive && (
                    <motion.div
                      layoutId="capability-accent"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute left-0 top-6 bottom-6 w-[3px] rounded-full bg-amber-700 dark:bg-amber-400"
                    />
                  )}
                  <span
                    className={`font-mono-metric text-sm font-semibold shrink-0 transition-colors ${isActive
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-zinc-400 dark:text-zinc-600"
                      }`}
                  >
                    {item.num}
                  </span>
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
                        {item.title}
                      </h3>
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border transition-colors ${isActive
                            ? "border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300"
                            : "border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400"
                          }`}
                      >
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. High-Contrast Seasonal & Climatic Spotlight with SVG Ring */}
      <section className="py-24 lg:py-32 px-4 sm:px-6 bg-zinc-900 dark:bg-[#F5F2EB] text-white dark:text-zinc-900 border-y border-zinc-800 dark:border-zinc-200 transition-colors">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400 dark:text-amber-700">
              Seasonal Analysis
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              One System. Three Growing Seasons.
            </h2>
            <AnimatePresence mode="wait">
              <motion.p
                key={season.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="text-base text-zinc-300 dark:text-zinc-600 leading-relaxed min-h-[4.5rem]"
              >
                {season.summary}
              </motion.p>
            </AnimatePresence>
            <div className="pt-2">
              <Link
                to={ROUTES.PREDICTION}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400 hover:text-amber-300 dark:text-amber-700 dark:hover:text-amber-800 transition-colors"
              >
                Test {season.label} conditions in Prediction Studio
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white/5 dark:bg-white border border-white/10 dark:border-zinc-200 p-6 sm:p-8 backdrop-blur-sm dark:shadow-xl space-y-6">
              {/* Animated Season Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10 dark:border-zinc-200">
                <div className="flex gap-1.5 bg-black/35 dark:bg-zinc-100 p-1 rounded-full">
                  {SEASONAL_PROFILES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSeason(idx)}
                      className={`relative px-4 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${activeSeason === idx
                          ? "text-zinc-950 dark:text-white"
                          : "text-zinc-300 hover:text-white dark:text-zinc-600 dark:hover:text-zinc-900"
                        }`}
                    >
                      {activeSeason === idx && (
                        <motion.span
                          layoutId="season-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-amber-400 dark:bg-amber-700"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  ))}
                </div>
                <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">
                  {season.period}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={season.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center"
                >
                  {/* Animated Circular Suitability Ring */}
                  <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-black/30 dark:bg-[#F9F8F6] border border-white/10 dark:border-zinc-200 p-6">
                    <div className="relative h-32 w-32 flex items-center justify-center">
                      <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
                        <circle
                          cx="60"
                          cy="60"
                          r="52"
                          stroke="currentColor"
                          className="text-white/15 dark:text-zinc-200"
                          strokeWidth="8"
                          fill="none"
                        />
                        <motion.circle
                          cx="60"
                          cy="60"
                          r="52"
                          stroke="url(#seasonRingGrad)"
                          strokeWidth="8"
                          strokeLinecap="round"
                          fill="none"
                          strokeDasharray={ringCircumference}
                          initial={{ strokeDashoffset: ringCircumference }}
                          animate={{ strokeDashoffset: ringOffset }}
                          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        />
                        <defs>
                          <linearGradient id="seasonRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#FBBF24" />
                            <stop offset="100%" stopColor="#B45309" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute text-center">
                        <div className="font-mono-metric text-xl font-bold text-white dark:text-zinc-900">
                          {season.match}%
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                          Sample Fit
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-center">
                      <div className="text-[11px] uppercase tracking-wider text-amber-400 dark:text-amber-700 font-semibold">
                        Example Crop
                      </div>
                      <div className="font-display text-2xl font-extrabold mt-0.5 text-white dark:text-zinc-900">
                        {season.crop}
                      </div>
                    </div>
                  </div>

                  {/* All 7 Model Parameters */}
                  <div className="sm:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {season.bars.map((bar, i) => (
                      <div
                        key={bar.label}
                        className={`rounded-xl bg-black/30 dark:bg-[#F9F8F6] border border-white/10 dark:border-zinc-200 px-3.5 py-2.5 space-y-1.5 ${
                          i === season.bars.length - 1 ? "sm:col-span-2" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-300 dark:text-zinc-600 font-medium">
                            {bar.label}
                          </span>
                          <span className="font-mono-metric font-bold text-white dark:text-zinc-900">
                            {bar.value}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/10 dark:bg-zinc-200 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${bar.pct}%` }}
                            transition={{
                              duration: 0.55,
                              delay: i * 0.04,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="h-full rounded-full bg-amber-400 dark:bg-amber-700"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 pt-1">
                Representative seasonal profile showing all 7 model inputs (N, P, K, pH, temperature, humidity, rainfall). Actual crop suitability and growing windows vary by region.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. System Workflow — Studio Window Frames */}
      <section className="py-24 lg:py-32 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-20">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              How It Works
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2 text-zinc-900 dark:text-white">
              From Soil Sample to Harvest Plan
            </h2>
          </div>

          <div className="space-y-24 lg:space-y-32">
            {WORKFLOW_CHAPTERS.map((chapter, index) => {
              const isReversed = index % 2 === 1;
              return (
                <motion.div
                  key={chapter.step}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.22 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
                >
                  <div
                    className={`lg:col-span-7 ${isReversed ? "lg:order-2" : "lg:order-1"
                      }`}
                  >
                    <div className="group rounded-3xl overflow-hidden bg-zinc-900 dark:bg-white border border-zinc-800 dark:border-zinc-200 shadow-xl shadow-zinc-950/15 dark:shadow-black/50 transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-amber-950/15 dark:hover:shadow-amber-500/10 hover:border-amber-500/40 dark:hover:border-amber-500/40">
                      {/* Opposite-theme Studio Window Top Bar */}
                      <div className="px-4 py-2.5 bg-zinc-800 dark:bg-zinc-100 border-b border-zinc-700 dark:border-zinc-200 flex items-center justify-between transition-colors duration-300">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-zinc-600 dark:bg-zinc-300 transition-colors duration-300 group-hover:bg-amber-500/80" />
                          <span className="h-2.5 w-2.5 rounded-full bg-zinc-600 dark:bg-zinc-300 transition-colors duration-300 group-hover:bg-amber-400/60" />
                          <span className="h-2.5 w-2.5 rounded-full bg-zinc-600 dark:bg-zinc-300 transition-colors duration-300 group-hover:bg-zinc-400" />
                        </div>
                        <span className="font-mono-metric text-[11px] text-zinc-400 dark:text-zinc-600">
                          {chapter.path.replace("agroseason.ai", "agroseason.app")}
                        </span>
                        <span className="w-8" />
                      </div>
                      <div className="relative overflow-hidden bg-zinc-950 dark:bg-zinc-50">
                        <img
                          src={chapter.darkImage}
                          alt={chapter.alt}
                          className="block dark:hidden w-full h-auto object-cover transition-all duration-700 ease-out group-hover:scale-[1.035] group-hover:brightness-[1.02]"
                        />
                        <img
                          src={chapter.lightImage}
                          alt={chapter.alt}
                          className="hidden dark:block w-full h-auto object-cover transition-all duration-700 ease-out group-hover:scale-[1.035] group-hover:brightness-[1.02]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-amber-950/10 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      </div>
                    </div>
                  </div>

                  <div
                    className={`lg:col-span-5 space-y-4 ${isReversed ? "lg:order-1" : "lg:order-2"
                      }`}
                  >
                    <div className="font-mono-metric text-5xl font-extrabold text-zinc-200 dark:text-zinc-800 select-none leading-none">
                      {chapter.step}
                    </div>
                    <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
                      {chapter.label}
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                      {chapter.title}
                    </h3>
                    <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {chapter.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Closing Call-to-Action */}
      <section className="py-16 lg:py-24 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="max-w-6xl mx-auto rounded-3xl bg-zinc-900 dark:bg-[#F5F2EB] border border-zinc-800 dark:border-zinc-200 px-6 py-16 sm:px-12 sm:py-20 text-center space-y-6 text-white dark:text-zinc-900 shadow-2xl"
        >
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400 dark:text-amber-700">
            Ready to Explore
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight max-w-2xl mx-auto">
            Analyze Your Soil &amp; Local Climate in Seconds
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 dark:text-zinc-600 max-w-xl mx-auto">
            Run a live crop suitability check or upload your own regional CSV
            dataset to train a custom model.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link to={ROUTES.PREDICTION}>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Button size="lg" className="rounded-full px-8 gap-2">
                  Open Prediction Studio
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </motion.div>
            </Link>
            <Link to={ROUTES.TRAINING}>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full px-7 border-white/30 bg-white/5 text-white hover:bg-white/15 dark:border-zinc-300 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 shadow-sm"
                >
                  Launch Training Lab
                </Button>
              </motion.div>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="font-semibold text-zinc-900 dark:text-zinc-200">
            Agro<span className="text-amber-700 dark:text-amber-400">Season</span> — Intelligent Crop Recommendation System
          </div>
          <div>Seasonal &amp; Climatic Analysis Using Machine Learning</div>
        </div>
      </footer>
    </div>
  );
};
