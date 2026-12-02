import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "../ui/Button";
import { ROUTES } from "../../utils/constants";

const CAPABILITIES = [
  {
    num: "01",
    title: "Seasonal & Climatic Assessment",
    description:
      "Evaluates temperature, relative humidity, and seasonal rainfall alongside real-time OpenWeatherMap geolocation data.",
  },
  {
    num: "02",
    title: "Soil Nutrient Profiling",
    description:
      "Analyzes Nitrogen (N), Phosphorus (P), Potassium (K), and Soil pH against optimal agronomic thresholds for each crop.",
  },
  {
    num: "03",
    title: "Dual-Model ML Pipeline",
    description:
      "Combines StandardScaler feature normalization, SMOTE class balancing, and Random Forest or XGBoost classification.",
  },
  {
    num: "04",
    title: "Custom Dataset Training & Reports",
    description:
      "Upload regional CSV datasets, inspect metrics and feature importance, and export formatted HTML/PDF advisory reports.",
  },
];

const SEASONAL_PROFILES = [
  {
    id: "kharif",
    label: "Kharif",
    period: "Monsoon • June – October",
    summary:
      "High rainfall and elevated humidity favor water-intensive crops with balanced nitrogen and potassium uptake.",
    crop: "Rice",
    match: "99.3%",
    metrics: [
      { label: "Temperature", value: "21°C" },
      { label: "Humidity", value: "82%" },
      { label: "Rainfall", value: "202 mm" },
      { label: "N / P / K", value: "90 · 42 · 43" },
    ],
  },
  {
    id: "rabi",
    label: "Rabi",
    period: "Winter • November – March",
    summary:
      "Cooler temperatures and moderate soil moisture create ideal conditions for winter cereals and cool-season vegetables.",
    crop: "Wheat",
    match: "98.7%",
    metrics: [
      { label: "Temperature", value: "16°C" },
      { label: "Humidity", value: "55%" },
      { label: "Rainfall", value: "60 mm" },
      { label: "N / P / K", value: "110 · 55 · 45" },
    ],
  },
  {
    id: "zaid",
    label: "Zaid",
    period: "Summer • March – June",
    summary:
      "Warm temperatures and lower rainfall suit fast-maturing summer fruits and heat-tolerant crops.",
    crop: "Watermelon",
    match: "99.6%",
    metrics: [
      { label: "Temperature", value: "26°C" },
      { label: "Humidity", value: "85%" },
      { label: "Rainfall", value: "50 mm" },
      { label: "N / P / K", value: "100 · 15 · 50" },
    ],
  },
];

const WORKFLOW_CHAPTERS = [
  {
    step: "01",
    label: "Input Acquisition",
    title: "Soil Nutrients & Live Climatic Telemetry",
    description:
      "Enter Nitrogen, Phosphorus, Potassium, and Soil pH alongside temperature, humidity, and rainfall—or sync your current location weather automatically.",
    image: "/inputs.png",
    alt: "Soil and climatic input parameters",
  },
  {
    step: "02",
    label: "Preprocessing",
    title: "Feature Scaling & SMOTE Class Balancing",
    description:
      "Agricultural datasets are validated, normalized with StandardScaler, and balanced via SMOTE so minority crop varieties are predicted reliably.",
    image: "/process-data.png",
    alt: "Agricultural data preprocessing pipeline",
  },
  {
    step: "03",
    label: "Model Training",
    title: "Random Forest & XGBoost Evaluation",
    description:
      "Train custom classifiers on regional CSV datasets and compare Accuracy, Precision, Recall, F1-Score, and Feature Importance side by side.",
    image: "/model-selection.png",
    alt: "Random Forest and XGBoost model selection",
  },
  {
    step: "04",
    label: "Advisory Output",
    title: "Ranked Crop Suitability & Printable Reports",
    description:
      "Inspect top crop recommendations, soil match radar charts, cultivation timelines, and export a formatted HTML/PDF advisory report.",
    image: "/results.png",
    alt: "Crop prediction results dashboard",
  },
];

export const Home = () => {
  const [activeSeason, setActiveSeason] = useState(0);
  const season = SEASONAL_PROFILES[activeSeason];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Spacious Editorial Hero */}
      <section className="pt-14 pb-20 lg:pt-20 lg:pb-28 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-7"
            >
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-600 dark:bg-amber-400" />
                AgroSeason AI • Seasonal &amp; Climatic ML
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold tracking-tight leading-[1.08] text-zinc-900 dark:text-white">
                Intelligent Crop Recommendation for{" "}
                <span className="text-amber-700 dark:text-amber-400">
                  Every Season.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                AgroSeason AI integrates seasonal and climatic analysis with soil
                nutrient profiling (<span className="font-mono-metric font-semibold text-zinc-900 dark:text-zinc-200">N-P-K</span> &amp; <span className="font-mono-metric font-semibold text-zinc-900 dark:text-zinc-200">pH</span>) using Random Forest and XGBoost to guide sustainable, data-driven cultivation.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to={ROUTES.PREDICTION}>
                  <Button size="lg" className="rounded-full px-8 gap-2">
                    Start Prediction
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to={ROUTES.TRAINING}>
                  <Button variant="outline" size="lg" className="rounded-full px-7">
                    Open Training Lab
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Right Clean Photography */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl overflow-hidden border border-zinc-200 dark:border-white/10 shadow-xl bg-zinc-100 dark:bg-zinc-900 aspect-[4/4.3] relative">
                <img
                  src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80"
                  alt="Golden agricultural field at sunset"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.14em] text-amber-300 font-semibold">
                      Precision Agriculture
                    </div>
                    <div className="font-display text-lg font-bold mt-0.5">
                      Soil &amp; Climate Intelligence
                    </div>
                  </div>
                  <span className="font-mono-metric text-xs px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20">
                    7 Features
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Spacious Typographic Metric Strip */}
          <div className="mt-16 pt-10 border-t border-zinc-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:divide-x sm:divide-zinc-200 dark:sm:divide-white/10">
            <div className="sm:pr-8">
              <div className="font-mono-metric text-3xl font-bold text-zinc-900 dark:text-white">
                99.3%
              </div>
              <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Cross-validated classification accuracy
              </div>
            </div>
            <div className="sm:px-8">
              <div className="font-mono-metric text-3xl font-bold text-zinc-900 dark:text-white">
                27+ Crops
              </div>
              <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Cereals, pulses, fruits, vegetables &amp; spices
              </div>
            </div>
            <div className="sm:pl-8">
              <div className="font-mono-metric text-3xl font-bold text-zinc-900 dark:text-white">
                RF &amp; XGBoost
              </div>
              <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Ensemble models with SMOTE balancing
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Capabilities — Editorial 2-Column Split List */}
      <section className="py-20 lg:py-28 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5 lg:sticky lg:top-28 self-start space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
              Capabilities
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Designed for Seasonal &amp; Climatic Precision
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Conventional crop selection relies on static historical habits. AgroSeason AI models the full interaction between soil chemistry and shifting weather patterns.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-zinc-200 dark:divide-white/10 border-t border-b border-zinc-200 dark:border-white/10">
            {CAPABILITIES.map((item) => (
              <div
                key={item.num}
                className="py-7 flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-8"
              >
                <span className="font-mono-metric text-sm font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                  {item.num}
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. High-Contrast Seasonal & Climatic Spotlight Band */}
      <section className="py-20 lg:py-28 px-4 sm:px-6 bg-[#F2EFE9] dark:bg-[#121215] border-y border-zinc-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
              Seasonal Variation Analysis
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
              One Model. Three Distinct Growing Seasons.
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {season.summary}
            </p>
            <div className="pt-2">
              <Link
                to={ROUTES.PREDICTION}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800 dark:text-amber-400 hover:underline"
              >
                Test {season.label} parameters in Prediction Studio
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-6">
              {/* Season Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-white/10">
                <div className="flex gap-2">
                  {SEASONAL_PROFILES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSeason(idx)}
                      className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                        activeSeason === idx
                          ? "bg-amber-700 text-white dark:bg-amber-500 dark:text-zinc-950"
                          : "bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {season.period}
                </span>
              </div>

              {/* Highlighted Result */}
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Optimal Crop Match
                  </div>
                  <div className="font-display text-3xl font-extrabold text-zinc-900 dark:text-white mt-1">
                    {season.crop}
                  </div>
                </div>
                <div className="font-mono-metric text-2xl font-bold text-amber-700 dark:text-amber-400">
                  {season.match} suitability
                </div>
              </div>

              {/* Clean 4-Metric Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                {season.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl bg-[#F9F8F6] dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-4"
                  >
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {m.label}
                    </div>
                    <div className="font-mono-metric text-base font-bold text-zinc-900 dark:text-white mt-1">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. System Workflow — Alternating Magazine Showcase */}
      <section className="py-20 lg:py-28 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
              End-to-End Pipeline
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2 text-zinc-900 dark:text-white">
              How AgroSeason AI Works
            </h2>
          </div>

          <div className="space-y-20 lg:space-y-28">
            {WORKFLOW_CHAPTERS.map((chapter, index) => {
              const isReversed = index % 2 === 1;
              return (
                <div
                  key={chapter.step}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
                >
                  <div
                    className={`lg:col-span-7 ${
                      isReversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div className="rounded-3xl overflow-hidden bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-3 shadow-md">
                      <img
                        src={chapter.image}
                        alt={chapter.alt}
                        className="w-full h-auto rounded-2xl object-cover"
                      />
                    </div>
                  </div>

                  <div
                    className={`lg:col-span-5 space-y-4 ${
                      isReversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <div className="font-mono-metric text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                      {chapter.step} — {chapter.label}
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                      {chapter.title}
                    </h3>
                    <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {chapter.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Closing Call-to-Action */}
      <section className="py-20 lg:py-24 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-[#101013]">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Analyze Your Soil &amp; Seasonal Climate
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400">
            Run a live crop suitability prediction or upload a regional CSV dataset to train and benchmark your own model.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link to={ROUTES.PREDICTION}>
              <Button size="lg" className="rounded-full px-8 gap-2">
                Open Prediction Studio
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to={ROUTES.TRAINING}>
              <Button variant="outline" size="lg" className="rounded-full px-7">
                Launch Training Lab
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="font-semibold text-zinc-900 dark:text-zinc-200">
            AgroSeason AI — Intelligent Crop Recommendation System
          </div>
          <div>
            Seasonal &amp; Climatic Analysis Using Machine Learning
          </div>
        </div>
      </footer>
    </div>
  );
};
