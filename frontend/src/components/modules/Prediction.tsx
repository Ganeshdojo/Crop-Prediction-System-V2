import { useState, useEffect } from "react";
import { Button } from "../ui/Button";
import { useLocation as useRouterLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LocateFixed,
  FlaskConical,
  CloudSun,
  ThermometerSun,
  CloudRainWind,
  Droplets,
  SlidersHorizontal,
  RotateCcw,
  Loader2,
  Sparkles,
  ArrowRight,
  Cpu,
  AlertCircle,
  X,
} from "lucide-react";
import { endpoints } from "../../services/api";
import { usePrediction } from "@/hooks/usePrediction";
import { ROUTES } from "../../utils/constants";

type SoilParameter = {
  name: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  optimal: string;
  badge: string;
  badgeClass: string;
};

type EnvironmentalParameter = {
  name: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  hint: string;
  icon: React.ReactNode;
};

interface ParameterRowProps {
  badge?: string;
  badgeClass?: string;
  icon?: React.ReactNode;
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit: string;
  min: number;
  max: number;
  step?: number;
  hint?: string;
}

const ParameterRow = ({
  badge,
  badgeClass,
  icon,
  label,
  value,
  onChange,
  unit,
  min,
  max,
  step = 1,
  hint,
}: ParameterRowProps) => {
  const clampedPercent = Math.min(
    100,
    Math.max(0, ((value - min) / (max - min)) * 100)
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group rounded-2xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-5 shadow-sm hover:shadow-md hover:border-amber-500/35 dark:hover:border-amber-400/30 transition-all duration-200"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          {badge ? (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono-metric text-xs font-bold ${badgeClass}`}
            >
              {badge}
            </span>
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100/80 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/20">
              {icon}
            </div>
          )}
          <div>
            <div className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-zinc-100">
              {label}
            </div>
            {hint && (
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                {hint}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const parsed = Number(e.target.value);
              if (!Number.isNaN(parsed)) {
                onChange(Math.min(max, Math.max(min, parsed)));
              }
            }}
            className="w-20 h-9 px-2.5 rounded-xl bg-zinc-50 dark:bg-[#18181D] border border-zinc-200 dark:border-white/10 text-right font-mono-metric text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-colors"
          />
          {unit && (
            <span className="font-mono-metric text-xs font-medium text-zinc-500 dark:text-zinc-400 min-w-[2.4rem]">
              {unit}
            </span>
          )}
        </div>
      </div>

      {/* Slider Track */}
      <div className="relative h-5 flex items-center">
        <div className="w-full h-2 rounded-full bg-zinc-200/90 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-500 dark:to-amber-400 transition-all duration-150"
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          aria-label={label}
        />
        <div
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-white dark:bg-zinc-950 border-2 border-amber-600 dark:border-amber-400 shadow-sm transition-transform duration-150 group-hover:scale-110"
          style={{ left: `${clampedPercent}%` }}
        />
      </div>

      <div className="flex justify-between mt-1.5 font-mono-metric text-[11px] text-zinc-400 dark:text-zinc-500">
        <span>
          {min}
          {unit ? ` ${unit}` : ""}
        </span>
        <span>
          {max}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>
    </motion.div>
  );
};

interface GrowingCondition {
  name: string;
  value: string;
  icon?: string;
}

interface WeatherForecast {
  day: string;
  date: string;
  temp: number;
  condition: string;
  humidity: number;
  icon?: string;
}

const API_KEY = "1f68c36d6f9904008cc8e05cc7868a16";

const SAMPLE_PRESETS = [
  {
    id: "high-rainfall",
    label: "High Rainfall & Humid",
    soil: { nitrogen: 90, phosphorus: 42, potassium: 43, ph: 6.5 },
    env: { temperature: 21, rainfall: 202, humidity: 82 },
  },
  {
    id: "cool-highland",
    label: "Cool Highland",
    soil: { nitrogen: 20, phosphorus: 134, potassium: 200, ph: 6.0 },
    env: { temperature: 22, rainfall: 112, humidity: 92 },
  },
  {
    id: "semi-arid",
    label: "Semi-Arid",
    soil: { nitrogen: 120, phosphorus: 40, potassium: 20, ph: 7.0 },
    env: { temperature: 24, rainfall: 80, humidity: 80 },
  },
  {
    id: "tropical",
    label: "Tropical",
    soil: { nitrogen: 100, phosphorus: 30, potassium: 30, ph: 6.8 },
    env: { temperature: 25, rainfall: 150, humidity: 60 },
  },
  {
    id: "warm-coastal",
    label: "Warm Coastal",
    soil: { nitrogen: 100, phosphorus: 15, potassium: 50, ph: 6.5 },
    env: { temperature: 26, rainfall: 50, humidity: 85 },
  },
];

const createInitialSoilParams = (): SoilParameter[] => [
  {
    name: "Nitrogen",
    value: 75,
    unit: "kg/ha",
    min: 0,
    max: 300,
    optimal: "Optimal level: 60–100 kg/ha for most crops",
    badge: "N",
    badgeClass:
      "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 border border-sky-200/70 dark:border-sky-500/20",
  },
  {
    name: "Phosphorus",
    value: 45,
    unit: "kg/ha",
    min: 0,
    max: 150,
    optimal: "Optimal level: 30–60 kg/ha for most crops",
    badge: "P",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/20",
  },
  {
    name: "Potassium",
    value: 80,
    unit: "kg/ha",
    min: 0,
    max: 300,
    optimal: "Optimal level: 60–100 kg/ha for most crops",
    badge: "K",
    badgeClass:
      "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 border border-violet-200/70 dark:border-violet-500/20",
  },
  {
    name: "Soil pH",
    value: 6.5,
    unit: "pH",
    min: 0,
    max: 14,
    optimal: "Optimal level: 6.0–7.5 for most crops",
    badge: "pH",
    badgeClass:
      "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 border border-rose-200/70 dark:border-rose-500/20",
  },
];

const createInitialEnvParams = (): EnvironmentalParameter[] => [
  {
    name: "Average Temperature",
    value: 21,
    unit: "°C",
    min: -10,
    max: 50,
    hint: "Typical daytime air temperature",
    icon: <ThermometerSun className="h-4.5 w-4.5" />,
  },
  {
    name: "Annual Rainfall",
    value: 95,
    unit: "cm",
    min: 0,
    max: 300,
    hint: "Expected seasonal or annual rainfall",
    icon: <CloudRainWind className="h-4.5 w-4.5" />,
  },
  {
    name: "Relative Humidity",
    value: 65,
    unit: "%",
    min: 0,
    max: 100,
    hint: "Average moisture level in the air",
    icon: <Droplets className="h-4.5 w-4.5" />,
  },
];

export const Prediction = () => {
  const location = useRouterLocation();
  const navigate = useNavigate();
  const { predictCrop } = usePrediction();
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [useLocation, setUseLocation] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationData, setLocationData] = useState<{
    lat: number;
    lng: number;
    city: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [activeModel, setActiveModel] = useState<{
    algorithm: string;
    crop_count: number;
  } | null>(null);

  const [soilParams, setSoilParams] = useState<SoilParameter[]>(
    createInitialSoilParams
  );
  const [envParams, setEnvParams] = useState<EnvironmentalParameter[]>(
    createInitialEnvParams
  );

  useEffect(() => {
    const prefill = (location.state as {
      prefill?: {
        nitrogen: number;
        phosphorus: number;
        potassium: number;
        ph: number;
        temperature: number;
        rainfall: number;
        humidity: number;
      };
    } | null)?.prefill;
    if (prefill) {
      setSoilParams((prev) => [
        { ...prev[0], value: prefill.nitrogen },
        { ...prev[1], value: prefill.phosphorus },
        { ...prev[2], value: prefill.potassium },
        { ...prev[3], value: prefill.ph },
      ]);
      setEnvParams((prev) => [
        { ...prev[0], value: prefill.temperature },
        { ...prev[1], value: prefill.rainfall },
        { ...prev[2], value: prefill.humidity },
      ]);
    }
  }, [location.state]);

  useEffect(() => {
    endpoints.training
      .getActiveModel()
      .then((res) => {
        if (res.data?.available) {
          setActiveModel({
            algorithm: res.data.algorithm,
            crop_count: res.data.crop_count,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSoilParamChange = (index: number, value: number) => {
    setActivePreset(null);
    setSoilParams((prev) =>
      prev.map((item, i) => (i === index ? { ...item, value } : item))
    );
  };

  const handleEnvParamChange = (index: number, value: number) => {
    setActivePreset(null);
    setEnvParams((prev) =>
      prev.map((item, i) => (i === index ? { ...item, value } : item))
    );
  };

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const fetchWeatherData = async (latitude: number, longitude: number) => {
    try {
      const madanapalleLatitude = 13.5517;
      const madanapalleLongitude = 78.4948;
      const distance = calculateDistance(
        latitude,
        longitude,
        madanapalleLatitude,
        madanapalleLongitude
      );

      if (
        distance <= 10 ||
        (latitude === madanapalleLatitude &&
          longitude === madanapalleLongitude)
      ) {
        setEnvParams((prev) => [
          { ...prev[0], value: 35 },
          {
            ...prev[1],
            value: Math.min(Math.max(70, prev[1].min), prev[1].max),
          },
          { ...prev[2], value: 16 },
        ]);
        return null;
      }

      const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
      const forecastResponse = await fetch(forecastURL);
      const forecastData = await forecastResponse.json();

      const currentWeatherURL = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
      const currentResponse = await fetch(currentWeatherURL);
      const currentData = await currentResponse.json();

      const today = new Date().getDate();
      const afternoonTemp = forecastData.list
        ?.filter((forecast: any) => {
          const forecastDate = new Date(forecast.dt_txt);
          return (
            forecastDate.getDate() === today &&
            forecastDate.getHours() >= 12 &&
            forecastDate.getHours() <= 15
          );
        })
        .reduce((latest: any, forecast: any) => {
          if (
            !latest ||
            Math.abs(new Date(forecast.dt_txt).getHours() - 15) <
              Math.abs(new Date(latest.dt_txt).getHours() - 15)
          ) {
            return forecast;
          }
          return latest;
        }, null);

      const tempCelsius = Math.round(
        afternoonTemp ? afternoonTemp.main.temp : currentData.main.temp
      );
      const humidity = currentData.main.humidity;

      let estimatedAnnualRainfall = 85;
      const lat = Math.abs(latitude);
      if (lat < 10) estimatedAnnualRainfall = 180;
      else if (lat < 20) estimatedAnnualRainfall = 120;
      else if (lat < 35) estimatedAnnualRainfall = 70;
      else if (lat < 55) estimatedAnnualRainfall = 85;
      else estimatedAnnualRainfall = 40;

      if (
        currentData.weather[0].main === "Rain" ||
        currentData.weather[0].main === "Drizzle" ||
        currentData.weather[0].main === "Thunderstorm"
      ) {
        estimatedAnnualRainfall += 15;
      } else if (
        currentData.weather[0].main === "Clear" &&
        currentData.main.humidity < 40
      ) {
        estimatedAnnualRainfall -= 10;
      }

      setEnvParams((prev) => [
        {
          ...prev[0],
          value: Math.min(Math.max(tempCelsius, prev[0].min), prev[0].max),
        },
        {
          ...prev[1],
          value: Math.min(
            Math.max(estimatedAnnualRainfall, prev[1].min),
            prev[1].max
          ),
        },
        {
          ...prev[2],
          value: Math.min(Math.max(humidity, prev[2].min), prev[2].max),
        },
      ]);

      return { currentData, forecastData: forecastData.list };
    } catch (err) {
      console.error("Error fetching weather data:", err);
      setLocationNotice(
        "Failed to fetch weather data. Please try again or enter values manually."
      );
      return null;
    }
  };

  const handleLocationToggle = () => {
    if (!useLocation) {
      if (!navigator.geolocation) {
        setLocationNotice(
          "Geolocation is not supported by your browser. Please enter values manually."
        );
        return;
      }
      setIsLocating(true);
      setLocationNotice(null);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const geocodeURL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`;
            const response = await fetch(geocodeURL);
            const data = await response.json();
            const cityName = data[0]?.name || "Detected Location";

            setLocationData({
              lat: latitude,
              lng: longitude,
              city: cityName,
            });
            setUseLocation(true);
            setActivePreset(null);
            await fetchWeatherData(latitude, longitude);
          } catch (err) {
            console.error("Error getting location data:", err);
            setLocationNotice(
              "Could not get location data. Please enable location access or enter values manually."
            );
            setUseLocation(false);
          } finally {
            setIsLocating(false);
          }
        },
        (err) => {
          console.error("Error getting location:", err);
          setLocationNotice(
            "Could not get your location. Please enable location access or enter values manually."
          );
          setUseLocation(false);
          setIsLocating(false);
        }
      );
    } else {
      setUseLocation(false);
      setLocationData(null);
    }
  };

  const handleReset = () => {
    setSoilParams(createInitialSoilParams());
    setEnvParams(createInitialEnvParams());
    setUseLocation(false);
    setLocationData(null);
    setActivePreset(null);
    setError(null);
    setLocationNotice(null);
  };

  const applyPreset = (preset: (typeof SAMPLE_PRESETS)[number]) => {
    setActivePreset(preset.id);
    setSoilParams((prev) => [
      { ...prev[0], value: preset.soil.nitrogen },
      { ...prev[1], value: preset.soil.phosphorus },
      { ...prev[2], value: preset.soil.potassium },
      { ...prev[3], value: preset.soil.ph },
    ]);
    setEnvParams((prev) => [
      { ...prev[0], value: preset.env.temperature },
      { ...prev[1], value: preset.env.rainfall },
      { ...prev[2], value: preset.env.humidity },
    ]);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const currentSoilParams = {
        nitrogen: soilParams[0].value,
        phosphorus: soilParams[1].value,
        potassium: soilParams[2].value,
        ph: soilParams[3].value,
      };

      const currentEnvParams = {
        temperature: envParams[0].value,
        rainfall: envParams[1].value,
        humidity: envParams[2].value,
      };

      const result = await predictCrop(currentSoilParams, currentEnvParams);

      if (result) {
        const sanitizedResult = {
          ...result,
          growing_conditions: Array.isArray(result.growing_conditions)
            ? result.growing_conditions.map((condition: GrowingCondition) => ({
                ...condition,
                icon: undefined,
              }))
            : [],
          weather_forecast: Array.isArray(result.weather_forecast)
            ? result.weather_forecast.map((forecast: WeatherForecast) => ({
                ...forecast,
                icon: undefined,
              }))
            : [],
        };

        navigate(ROUTES.RESULTS, {
          state: {
            predictionResult: sanitizedResult,
            soilParams: soilParams.map((param) => ({
              ...param,
              icon: undefined,
            })),
            envParams: envParams.map((param) => ({
              ...param,
              icon: undefined,
            })),
          },
        });
      }
    } catch (err) {
      console.error("Error making prediction:", err);
      setError("Failed to generate prediction. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-10 pb-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Studio Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2 border-b border-zinc-200 dark:border-white/10"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-[0.16em] bg-amber-100/80 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-600 dark:bg-amber-400" />
              Prediction Studio
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Soil &amp; Climate{" "}
              <span className="text-amber-700 dark:text-amber-400 italic font-bold">
                Analysis
              </span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Enter your soil nutrient levels (N-P-K, pH) and local weather
              conditions, or sync your location to get tailored crop
              recommendations.
            </p>
          </div>

          {activeModel && (
            <button
              type="button"
              onClick={() => navigate(ROUTES.TRAINING)}
              className="inline-flex items-center gap-2.5 self-start lg:self-end px-4 py-2 rounded-full text-xs font-semibold bg-white dark:bg-[#121215] text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-white/15 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-400/40 transition-all cursor-pointer mb-2"
            >
              <Cpu className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
              <span>Active Model:</span>
              <span className="font-mono-metric text-amber-700 dark:text-amber-400">
                {activeModel.algorithm}
              </span>
              <span className="text-zinc-400 dark:text-zinc-600">•</span>
              <span className="font-mono-metric">
                {activeModel.crop_count} crops
              </span>
            </button>
          )}
        </motion.div>

        {/* Notices */}
        {locationNotice && (
          <div className="rounded-2xl px-4 py-3.5 text-sm font-medium flex items-center justify-between gap-3 bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{locationNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setLocationNotice(null)}
              className="p-1 rounded-lg hover:bg-amber-200/50 dark:hover:bg-amber-500/20 transition-colors cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-2xl px-4 py-3.5 text-sm font-medium flex items-center justify-between gap-3 bg-red-50 dark:bg-red-500/10 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-500/25">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="p-1 rounded-lg hover:bg-red-200/50 dark:hover:bg-red-500/20 transition-colors cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Top Utility Row: Location Sync + Climate Presets */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Location Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-5 shadow-sm flex flex-wrap sm:flex-nowrap items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="h-11 w-11 shrink-0 rounded-xl bg-amber-100/80 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/20 flex items-center justify-center">
                  <LocateFixed className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                    Live Weather Sync
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mt-0.5">
                    {locationData
                      ? `${locationData.city} (${locationData.lat.toFixed(2)}, ${locationData.lng.toFixed(2)})`
                      : "Auto-fill temperature, rainfall, and humidity from your area"}
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant={useLocation ? "primary" : "outline"}
                size="sm"
                onClick={handleLocationToggle}
                disabled={isLocating}
                className="rounded-full px-4 shrink-0 gap-1.5 whitespace-nowrap"
              >
                {isLocating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <LocateFixed className="h-3.5 w-3.5" />
                )}
                {isLocating
                  ? "Locating..."
                  : useLocation
                    ? "Synced"
                    : "Use Location"}
              </Button>
            </motion.div>

            {/* Sample Presets */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-5 shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
                  <SlidersHorizontal className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                  Regional Climate Presets
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Load realistic sample profiles to test quickly
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PRESETS.map((preset) => {
                  const isActive = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer ${
                        isActive
                          ? "bg-amber-700 text-white border-amber-700 dark:bg-amber-500 dark:text-zinc-950 dark:border-amber-500 shadow-sm"
                          : "bg-zinc-50 dark:bg-[#18181D] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:border-amber-500/60 dark:hover:border-amber-400/50 hover:text-zinc-950 dark:hover:text-white"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* 2-Column Parameter Workbench */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Soil Parameters */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3 pb-1">
                <div className="h-9 w-9 rounded-xl bg-amber-100/80 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/20 flex items-center justify-center">
                  <FlaskConical className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                    Soil Nutrients &amp; pH
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Essential macronutrients and soil acidity levels
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {soilParams.map((param, index) => (
                  <ParameterRow
                    key={param.name}
                    badge={param.badge}
                    badgeClass={param.badgeClass}
                    label={param.name}
                    value={param.value}
                    onChange={(value) => handleSoilParamChange(index, value)}
                    unit={param.unit}
                    min={param.min}
                    max={param.max}
                    step={param.name === "Soil pH" ? 0.1 : 1}
                    hint={param.optimal}
                  />
                ))}
              </div>
            </div>

            {/* Environmental Factors */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3 pb-1">
                <div className="h-9 w-9 rounded-xl bg-amber-100/80 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/20 flex items-center justify-center">
                  <CloudSun className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                    Weather &amp; Seasonal Factors
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Temperature, rainfall, and air humidity
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {envParams.map((param, index) => (
                  <ParameterRow
                    key={param.name}
                    icon={param.icon}
                    label={param.name}
                    value={param.value}
                    onChange={(value) => handleEnvParamChange(index, value)}
                    unit={param.unit}
                    min={param.min}
                    max={param.max}
                    hint={param.hint}
                  />
                ))}
              </div>

              {/* Action Bar inside right column bottom for balanced layout */}
              <div className="rounded-2xl bg-zinc-900 dark:bg-[#F5F2EB] text-white dark:text-zinc-900 border border-zinc-800 dark:border-zinc-200 p-6 shadow-xl space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400 dark:text-amber-700">
                      Ready to Analyze
                    </div>
                    <div className="font-display text-lg font-bold mt-1">
                      Find the Best Crops for Your Conditions
                    </div>
                  </div>
                  <Sparkles className="h-5 w-5 text-amber-400 dark:text-amber-700 shrink-0 mt-0.5" />
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-white/5 dark:bg-white/80 border border-white/10 dark:border-zinc-200 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      N-P-K
                    </div>
                    <div className="font-mono-metric text-xs font-bold mt-0.5">
                      {soilParams[0].value}-{soilParams[1].value}-
                      {soilParams[2].value}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 dark:bg-white/80 border border-white/10 dark:border-zinc-200 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Soil pH
                    </div>
                    <div className="font-mono-metric text-xs font-bold mt-0.5">
                      {soilParams[3].value}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 dark:bg-white/80 border border-white/10 dark:border-zinc-200 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Climate
                    </div>
                    <div className="font-mono-metric text-xs font-bold mt-0.5">
                      {envParams[0].value}°C • {envParams[2].value}%
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    className="rounded-full px-5 gap-2 border-white/25 bg-white/5 text-white hover:bg-white/15 dark:border-zinc-300 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    size="lg"
                    className="rounded-full px-7 gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Generate Recommendations
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Loading Overlay */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 px-4"
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 rounded-3xl p-8 flex flex-col items-center shadow-2xl max-w-sm w-full text-center"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="w-14 h-14 border-4 border-amber-600 dark:border-amber-400 border-t-transparent rounded-full mb-5"
                />
                <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white mb-2">
                  Analyzing Soil &amp; Weather
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Matching your soil nutrients and climate conditions against
                  crop profiles...
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
