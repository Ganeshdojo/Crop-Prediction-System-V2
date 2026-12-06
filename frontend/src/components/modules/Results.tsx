import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { DataVisualizer } from "../ui/DataVisualizer";
import { motion, AnimatePresence } from "framer-motion";
import cropData from "../../data/recommendations/crop_data.json";

type CropMatch = {
  name: string;
  match: number;
  image: string;
};

type MatchParameter = {
  name: string;
  match: number;
  value: number;
  unit: string;
};

type GrowthCondition = {
  name: string;
  value: string;
  icon: React.ReactNode;
};

type WeatherDay = {
  day: string;
  date: string;
  temp: number;
  condition: string;
  icon: React.ReactNode;
  humidity?: number;
  wind?: number;
  pressure?: number;
};

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardHover = {
  rest: { scale: 1 },
  hover: {
    scale: 1.02,
    transition: { duration: 0.2 },
  },
};

// Weather icon mapping helper function
const getWeatherIcon = (condition: string) => {
  switch (condition.toLowerCase()) {
    case "scattered clouds":
      return (
        <svg
          className="h-8 w-8 text-gray-600"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M4 11.9c0-1.7 1.3-3 3-3 .7 0 1.3.2 1.8.6.5-1.9 2.2-3.4 4.2-3.4 2.4 0 4.4 2 4.4 4.4 0 .3 0 .7-.1 1 .1 0 .3-.1.4-.1 1.7 0 3 1.3 3 3s-1.3 3-3 3H7c-1.7 0-3-1.3-3-3z" />
        </svg>
      );
    case "clear sky":
      return (
        <svg
          className="h-8 w-8 text-yellow-400"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.64 5.64l1.41 1.41M16.95 16.95l1.41 1.41M16.95 7.05l-1.41 1.41M5.64 18.36l1.41-1.41" />
        </svg>
      );
    case "few clouds":
      return (
        <svg
          className="h-8 w-8 text-gray-600"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M4 11.9c0-1.7 1.3-3 3-3 .7 0 1.3.2 1.8.6.5-1.9 2.2-3.4 4.2-3.4 2.4 0 4.4 2 4.4 4.4 0 .3 0 .7-.1 1 .1 0 .3-.1.4-.1 1.7 0 3 1.3 3 3s-1.3 3-3 3H7c-1.7 0-3-1.3-3-3z" />
        </svg>
      );
    default:
      return (
        <svg
          className="h-8 w-8 text-gray-600"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M4 11.9c0-1.7 1.3-3 3-3 .7 0 1.3.2 1.8.6.5-1.9 2.2-3.4 4.2-3.4 2.4 0 4.4 2 4.4 4.4 0 .3 0 .7-.1 1 .1 0 .3-.1.4-.1 1.7 0 3 1.3 3 3s-1.3 3-3 3H7c-1.7 0-3-1.3-3-3z" />
        </svg>
      );
  }
};

// First, let's define an interface for the nutrient status
interface NutrientRecommendation {
  name: string;
  currentLevel: number;
  requiredRange: string;
  recommendation: string;
}

// Move the function definition here, before the Results component
const generateGrowingRecommendations = (
  cropName: string,
  soilData: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    ph: number;
    rainfall: number;
  },
  cropData: any
) => {
  const recommendations = [];
  const crop = cropName.toLowerCase();

  // Add error handling for missing crop data
  if (!cropData || !cropData[crop]) {
    console.error(`No data found for crop: ${crop}`);
    return [
      "No specific recommendations available for this crop at the moment.",
    ];
  }

  const cropInfo = cropData[crop];

  // Add error handling for missing soil requirements
  if (!cropInfo.soilRequirements) {
    console.error(`No soil requirements found for crop: ${crop}`);
    return ["No soil requirement data available for this crop."];
  }

  // pH Recommendation
  const currentPH = soilData.ph;
  const optimalPHRange = cropInfo.soilRequirements.ph;

  if (!optimalPHRange) {
    console.error(`No pH range found for crop: ${crop}`);
  } else {
    const [minPH, maxPH] = optimalPHRange.split("-").map(Number);

    if (currentPH < minPH) {
      recommendations.push(
        `Your soil's pH is low at ${currentPH} - add agricultural lime to reach the ideal range of ${optimalPHRange} for ${crop}`
      );
    } else if (currentPH > maxPH) {
      recommendations.push(
        `Your soil's pH is high at ${currentPH} - add sulfur to reach the ideal range of ${optimalPHRange} for ${crop}`
      );
    } else {
      recommendations.push(
        `Your soil's pH of ${currentPH} is perfect for ${crop} cultivation`
      );
    }
  }

  // NPK Recommendations
  const nutrientStatus: string[] = [];
  const nutrients = {
    nitrogen: { name: "Nitrogen", fertilizer: "urea fertilizer" },
    phosphorus: { name: "Phosphorus", fertilizer: "phosphate fertilizer" },
    potassium: { name: "Potassium", fertilizer: "potash" },
  };

  Object.entries(nutrients).forEach(([nutrient, info]) => {
    const currentLevel = soilData[nutrient as keyof typeof soilData];
    const requiredRange = cropInfo.soilRequirements[nutrient];

    if (!requiredRange) {
      console.error(`No ${nutrient} range found for crop: ${crop}`);
      return;
    }

    const [minReq, maxReq] = requiredRange
      .split("-")
      .map((n: string) => parseInt(n));

    if (currentLevel < minReq) {
      nutrientStatus.push(
        `${info.name} is low at ${currentLevel} kg/ha - add ${
          minReq - currentLevel
        } kg/ha more through ${info.fertilizer}`
      );
    } else if (currentLevel > maxReq) {
      nutrientStatus.push(
        `${info.name} is high at ${currentLevel} kg/ha - reduce application for next season`
      );
    } else {
      nutrientStatus.push(
        `${info.name} looks good at ${currentLevel} kg/ha, within the optimal range of ${requiredRange} kg/ha`
      );
    }
  });

  if (nutrientStatus.length > 0) {
    recommendations.push(
      `Looking at your soil nutrients:\n- ${nutrientStatus.join("\n- ")}`
    );
  }

  // Water Recommendation
  const currentRainfall = soilData.rainfall || 0;
  const requiredRainfall = cropInfo.growingConditions?.Rainfall;

  if (!requiredRainfall) {
    console.error(`No rainfall data found for crop: ${crop}`);
  } else {
    const [minRain, maxRain] = requiredRainfall
      .split("-")
      .map((n: string) => parseInt(n));

    recommendations.push(
      `With your area receiving ${currentRainfall * 10} mm rainfall, ${
        currentRainfall * 10 < minRain
          ? `you'll need supplemental irrigation. Plan for ${Math.ceil(
              (minRain - currentRainfall) / 30
            )}mm water every 10 days`
          : `you have adequate rainfall for ${crop}`
      }`
    );
  }

  return recommendations.length > 0
    ? recommendations
    : ["No specific recommendations available for this crop at the moment."];
};

interface GrowingRecommendationsProps {
  cropName: string;
  soilData: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    ph: number;
    rainfall: number;
  };
  cropData: {
    [key: string]: {
      image: string;
      growingConditions: {
        Temperature: string;
        Rainfall: string;
        "Growth Period"?: string;
        "Optimal pH"?: string;
        GrowthPeriod?: string;
        OptimalpH?: string;
      };
      soilRequirements: {
        nitrogen?: string;
        phosphorus?: string;
        potassium?: string;
        ph?: string;
        Nitrogen?: string;
        Phosphorus?: string;
        Potassium?: string;
        pH?: string;
      };
      description: string;
    };
  };
}

const GrowingRecommendations: React.FC<GrowingRecommendationsProps> = ({
  cropName,
  soilData,
  cropData,
}) => {
  const recommendations = generateGrowingRecommendations(
    cropName,
    soilData,
    cropData
  );

  const categorizeTip = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes("ph")) return { tag: "Soil pH", tone: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300" };
    if (lower.includes("nitrogen") || lower.includes("urea")) return { tag: "Nitrogen", tone: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300" };
    if (lower.includes("phosphorus") || lower.includes("phosphate")) return { tag: "Phosphorus", tone: "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300" };
    if (lower.includes("potassium") || lower.includes("potash")) return { tag: "Potassium", tone: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300" };
    if (lower.includes("rain") || lower.includes("water") || lower.includes("irrigation")) return { tag: "Water & Irrigation", tone: "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300" };
    return { tag: "Field Care", tone: "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200" };
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
          Growing Recommendations
        </h3>
        <span className="font-mono-metric text-xs text-zinc-500 dark:text-zinc-400">
          {recommendations.length} action items
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {recommendations.map((recommendation, index) => {
          const { tag, tone } = categorizeTip(recommendation);
          return (
            <div
              key={index}
              className="p-4 bg-zinc-50 dark:bg-[#18181D] rounded-2xl border border-zinc-200/80 dark:border-white/10 hover:border-amber-500/35 transition-all duration-200 flex items-start gap-3.5"
            >
              <span className="font-mono-metric text-xs font-bold h-6 w-6 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                {index + 1}
              </span>
              <div className="space-y-1.5 min-w-0 flex-1">
                <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${tone}`}>
                  {tag}
                </span>
                <p className="text-sm text-zinc-700 dark:text-zinc-200 whitespace-pre-line leading-relaxed">
                  {recommendation}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const buildDynamicCropTimeline = (
  cropName: string,
  info: Record<string, any>
): Array<{ stage: string; duration: string; description: string }> => {
  const key = cropName.toLowerCase().replace(/\s+/g, "");
  const growthPeriod = info?.growingConditions?.["Growth Period"] || "Seasonal cycle";

  if (["rice", "paddy"].includes(key)) {
    return [
      { stage: "Nursery & Field Puddling", duration: "Days 1–20", description: "Raise healthy seedlings in nursery beds and puddle main field." },
      { stage: "Transplanting", duration: "Days 21–30", description: "Transplant 2–3 seedlings per hill at 20×15 cm spacing." },
      { stage: "Active Tillering", duration: "Days 31–60", description: "Maintain 2–5 cm standing water and apply split nitrogen." },
      { stage: "Panicle & Flowering", duration: "Days 61–90", description: "Protect panicle initiation and ensure steady moisture." },
      { stage: "Ripening & Harvest", duration: growthPeriod, description: "Drain field 10 days before harvest once 85% grains turn golden." },
    ];
  }
  if (["carrot", "radish", "potato", "onion", "garlic", "colacasia", "sweetpotato"].includes(key)) {
    return [
      { stage: "Deep Loose Bed Prep", duration: "Week 1", description: `Loosen soil 25–30 cm deep and clear stones for straight ${cropName} growth.` },
      { stage: "Sowing & Germination", duration: "Weeks 1–2", description: "Sow shallowly in moist soil and keep surface evenly damp." },
      { stage: "Thinning & Weeding", duration: "Weeks 3–4", description: "Thin crowded seedlings to give roots/bulbs room to expand." },
      { stage: "Root / Bulb Bulking", duration: "Weeks 5–8", description: "Apply potassium-rich feed and maintain even soil moisture." },
      { stage: "Maturation & Harvest", duration: growthPeriod, description: "Harvest promptly when roots/bulbs reach full size and color." },
    ];
  }
  if (["watermelon", "muskmelon", "cucumber", "bottlegourd", "roundgourd"].includes(key)) {
    return [
      { stage: "Raised Bed & Sowing", duration: "Week 1", description: "Sow 2–3 seeds per hill on raised beds with organic compost." },
      { stage: "Vine Running", duration: "Weeks 2–4", description: "Thin to strongest vine and guide runners along mulched rows." },
      { stage: "Flowering & Pollination", duration: "Weeks 5–6", description: "Support bee pollination and avoid overhead watering." },
      { stage: "Fruit Sizing & Ripening", duration: growthPeriod, description: "Reduce water slightly near maturity for sweeter, firmer fruit." },
    ];
  }
  if (["apple", "mango", "banana", "greenbanana", "grapes", "orange", "papaya", "pomegranate", "coconut", "tamarindfruit"].includes(key)) {
    return [
      { stage: "Pit Prep & Planting", duration: "Establishment", description: `Prepare well-drained pits enriched with compost for ${cropName}.` },
      { stage: "Vegetative Canopy", duration: "Growth Phase", description: "Support root establishment, pruning, and balanced N-P-K feeding." },
      { stage: "Flowering & Fruit Set", duration: "Bloom Stage", description: "Protect blossoms and maintain steady moisture during fruit set." },
      { stage: "Fruit Sizing & Harvest", duration: growthPeriod, description: "Apply potassium for fruit quality and harvest at peak maturity." },
    ];
  }
  if (["chickpea", "bengalgram", "blackgram", "lentil", "kidneybeans", "mothbeans", "mungbean", "pigeonpeas", "peas"].includes(key)) {
    return [
      { stage: "Seed Prep & Sowing", duration: "Week 1", description: "Treat seed with Rhizobium inoculant and sow in well-drained soil." },
      { stage: "Emergence & Nodulation", duration: "Weeks 2–3", description: "Root nodules form to fix atmospheric nitrogen naturally." },
      { stage: "Branching & Flowering", duration: "Weeks 4–7", description: "Avoid excess waterlogging and monitor for pod borers." },
      { stage: "Pod Filling & Harvest", duration: growthPeriod, description: "Harvest when 80% of pods dry and turn straw-brown." },
    ];
  }
  if (["cotton", "jute", "coffee"].includes(key)) {
    return [
      { stage: "Land Prep & Sowing", duration: "Weeks 1–2", description: `Prepare fine tilth and sow ${cropName} at recommended row spacing.` },
      { stage: "Vegetative Growth", duration: "Weeks 3–8", description: "Weed early and apply balanced basal and top-dress nutrients." },
      { stage: "Bud / Flowering", duration: "Weeks 9–14", description: "Maintain uniform moisture to prevent bud or flower drop." },
      { stage: "Maturation & Picking", duration: growthPeriod, description: "Pick mature bolls, stems, or cherries in clean dry weather." },
    ];
  }
  if (["amaranthus", "spinach", "cabbage", "ladiesfinger", "tomato", "brinjal", "chilli"].includes(key)) {
    return [
      { stage: "Bed Prep & Sowing", duration: "Weeks 1–2", description: "Sow or transplant vigorous seedlings into compost-rich beds." },
      { stage: "Vegetative Canopy", duration: "Weeks 3–4", description: "Side-dress with nitrogen and keep beds weed-free." },
      { stage: "Flowering / Fruiting", duration: "Weeks 5–7", description: "Provide steady irrigation and stake tall plants if needed." },
      { stage: "Picking & Harvest", duration: growthPeriod, description: "Harvest tender leaves or mature fruits every 3–5 days." },
    ];
  }
  return [
    { stage: "Land Prep & Sowing", duration: "Weeks 1–2", description: `Prepare seedbed and sow ${cropName} at optimal depth and spacing.` },
    { stage: "Emergence & Establishment", duration: "Weeks 2–4", description: "Ensure uniform germination and control early weeds." },
    { stage: "Vegetative & Flowering", duration: "Mid Cycle", description: "Apply split nutrients and irrigate at critical growth stages." },
    { stage: "Maturation & Harvest", duration: growthPeriod, description: "Harvest once crop reaches full physiological maturity." },
  ];
};

// Loading Spinner Component
const LoadingSpinner = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
  >
    <motion.div
      initial={{ scale: 0.8 }}
      animate={{ scale: 1 }}
      className="bg-white dark:bg-[#1a1a1a] rounded-lg p-8 flex flex-col items-center"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        className="w-16 h-16 border-4 border-amber-600 dark:border-amber-400 border-t-transparent rounded-full"
      />
      <h3 className="text-xl font-semibold mt-4 mb-2">Processing Results</h3>
      <p className="text-gray-500 dark:text-gray-400 text-center">
        Analyzing your soil and environmental parameters...
      </p>
    </motion.div>
  </motion.div>
);

export const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  const [recommendedCrop, setRecommendedCrop] = useState<CropMatch>({
    name: "",
    match: 0,
    image: "",
  });

  const [soilTestResults, setSoilTestResults] = useState({
    nitrogen: 0,
    phosphorus: 0,
    potassium: 0,
    ph: 0,
    rainfall: 0,
  });
  const [climateInputs, setClimateInputs] = useState({
    temperature: 21,
    rainfall: 95,
    humidity: 65,
  });

  const [growthConditions, setGrowthConditions] = useState<GrowthCondition[]>(
    []
  );
  const [alternativeCrops, setAlternativeCrops] = useState<
    Array<{ name: string; match: number; source?: string }>
  >([]);
  const [growingRecommendations, setGrowingRecommendations] = useState<
    string[]
  >([]);
  const [timeline, setTimeline] = useState<
    Array<{ stage: string; duration: string; description: string }>
  >([]);

  const [weatherForecast, setWeatherForecast] = useState<WeatherDay[]>([]);
  const [isWeatherLoading, setIsWeatherLoading] = useState(true);
  const [weatherLocation, setWeatherLocation] = useState("Madanapalle, IN");
  const [statusNotice, setStatusNotice] = useState<{
    type: "success" | "info" | "error";
    message: string;
  } | null>(null);

  const showNotice = (
    message: string,
    type: "success" | "info" | "error" = "info"
  ) => {
    setStatusNotice({ message, type });
    setTimeout(() => {
      setStatusNotice((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const [comparedCrops, setComparedCrops] = useState<string[]>([]);
  const [sortMetric, setSortMetric] = useState<string>("Overall Match");
  const [cropMetrics, setCropMetrics] = useState({
    Wheat: [90, 95, 70, 85, 88],
    Barley: [85, 90, 75, 80, 80],
    Oats: [82, 85, 78, 79, 75],
    Maize: [78, 75, 85, 65, 90],
  });

  const metrics = [
    "Soil Match",
    "Climate",
    "Water Needs",
    "Disease Resistance",
    "Yield Potential",
  ];

  // Add an OpenWeatherMap API key
  const API_KEY = "1f68c36d6f9904008cc8e05cc7868a16";

  useEffect(() => {
    // Main data loading
    setIsLoading(true);

    // Check if we have data from location state
    if (location.state?.predictionResult) {
      const { predictionResult, soilParams, envParams } = location.state;

      // Set soil test results from the passed parameters
      setSoilTestResults({
        nitrogen: soilParams[0].value,
        phosphorus: soilParams[1].value,
        potassium: soilParams[2].value,
        ph: soilParams[3].value,
        rainfall: envParams[1].value,
      });
      setClimateInputs({
        temperature: envParams[0].value,
        rainfall: envParams[1].value,
        humidity: envParams[2].value,
      });

      const topCrop = predictionResult.top_crop;
      const topKey = topCrop.crop.toLowerCase().replace(/\s+/g, "");
      const topCropInfo = (cropData as Record<string, any>)[topKey] || {};

      // Deterministic agronomic fit helper across all 7 soil & climate parameters
      const parseCropRange = (str?: string): [number, number] | null => {
        if (!str) return null;
        const nums = str.match(/[\d.]+/g)?.map(Number);
        if (!nums || nums.length < 2) return null;
        return [nums[0], nums[1]];
      };

      const scoreParam = (actual: number, range: [number, number] | null) => {
        if (!range) return 75;
        const [min, max] = range;
        if (actual >= min && actual <= max) return 100;
        const span = Math.max(1, max - min);
        const dist = actual < min ? min - actual : actual - max;
        return Math.max(20, 100 - (dist / span) * 45);
      };

      const scoreCropFit = (info: any) => {
        const reqs = info?.soilRequirements || {};
        const conds = info?.growingConditions || {};
        const scores = [
          scoreParam(soilParams[0].value, parseCropRange(reqs.nitrogen)),
          scoreParam(soilParams[1].value, parseCropRange(reqs.phosphorus)),
          scoreParam(soilParams[2].value, parseCropRange(reqs.potassium)),
          scoreParam(soilParams[3].value, parseCropRange(reqs.ph)) * 1.15,
          scoreParam(envParams[0].value, parseCropRange(conds.Temperature)) * 1.25,
          scoreParam(envParams[1].value * 10, parseCropRange(conds.Rainfall)) * 1.15,
          scoreParam(envParams[2].value, [45, 85]) * 0.85,
        ];
        const avg = scores.reduce((a, b) => a + b, 0) / 7.4;
        return Math.min(98, Math.max(30, Math.round(avg)));
      };

      const rawTopPct =
        topCrop.confidence > 1 ? topCrop.confidence : topCrop.confidence * 100;
      const topAgronomicFit = scoreCropFit(topCropInfo);
      const mlWeight = rawTopPct >= 90 ? 0.65 : 0.45;
      const topMatch = Math.min(
        99,
        Math.max(
          55,
          Math.round(rawTopPct * mlWeight + topAgronomicFit * (1 - mlWeight))
        )
      );

      setRecommendedCrop({
        name: topCrop.crop,
        match: topMatch,
        image: topCropInfo?.image || cropData["wheat"].image,
      });

      const mlRunnerUps = (predictionResult.crop_matches || [])
        .filter(
          (m: any) =>
            m.crop.toLowerCase().replace(/\s+/g, "") !== topKey &&
            Number(m.confidence) > 0.02
        )
        .slice(0, 2)
        .map((m: any) => {
          const altKey = m.crop.toLowerCase().replace(/\s+/g, "");
          const altInfo = (cropData as Record<string, any>)[altKey] || {};
          const altFit = scoreCropFit(altInfo);
          const mlPct = Math.min(100, Math.round(Number(m.confidence) * 100));
          return {
            name: m.crop,
            match: Math.round(altFit * 0.7 + mlPct * 0.3),
            source: "Close Match",
          };
        });

      const usedKeys = new Set([
        topKey,
        ...mlRunnerUps.map((c: any) => c.name.toLowerCase().replace(/\s+/g, "")),
      ]);

      if (mlRunnerUps.length < 2) {
        const agronomicCandidates = Object.entries(
          cropData as Record<string, any>
        )
          .filter(([key]) => !usedKeys.has(key))
          .map(([key, info]) => ({
            name: key.charAt(0).toUpperCase() + key.slice(1),
            match: scoreCropFit(info),
            source: "Agronomic Match",
          }))
          .sort((a, b) => b.match - a.match)
          .slice(0, 2 - mlRunnerUps.length);

        mlRunnerUps.push(...agronomicCandidates);
      }

      // Preserve natural scores while guaranteeing #1 > #2 > #3
      const normalizedAlts = mlRunnerUps
        .sort((a: any, b: any) => b.match - a.match)
        .slice(0, 2)
        .map((alt: any, idx: number) => ({
          ...alt,
          match: Math.max(
            30,
            Math.min(idx === 0 ? topMatch - 2 : topMatch - 4, alt.match)
          ),
        }));
      if (
        normalizedAlts.length === 2 &&
        normalizedAlts[1].match >= normalizedAlts[0].match
      ) {
        normalizedAlts[1].match = Math.max(28, normalizedAlts[0].match - 2);
      }

      setAlternativeCrops(normalizedAlts);

      // Set growing conditions with regenerated icons
      setGrowthConditions(
        predictionResult.growing_conditions.map((condition: GrowthCondition) => ({
          ...condition,
          icon: getConditionIcon(condition.name)
        }))
      );

      // Set recommendations
      setGrowingRecommendations(predictionResult.recommendations);

      // Build crop-accurate dynamic timeline from crop_data.json
      setTimeline(buildDynamicCropTimeline(topCrop.crop, topCropInfo));

      // Set weather forecast with regenerated icons
      if (predictionResult.weather_forecast) {
        setWeatherForecast(
          predictionResult.weather_forecast.map((forecast: WeatherDay) => ({
            ...forecast,
            icon: getWeatherIcon(forecast.condition)
          }))
        );
      }

      setIsLoading(false);
    } else {
      navigate("/prediction");
    }
  }, [location.state, navigate]);

  useEffect(() => {
    // Fetch weather data when component mounts
    fetchWeatherData();
  }, []); // Empty dependency array means this runs once when component mounts

  // Standalone weather data fetching function (defaults to live Madanapalle weather)
  const fetchWeatherData = async () => {
    setIsWeatherLoading(true);

    try {
      setWeatherLocation("Madanapalle, IN");
      const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=13.5517&lon=78.4948&appid=${API_KEY}`;
      const forecastResponse = await fetch(forecastURL);

      if (!forecastResponse.ok) {
        throw new Error(`Weather API responded with status: ${forecastResponse.status}`);
      }

      const forecastData = await forecastResponse.json();
      const processedForecast = processWeatherData(forecastData.list);
      setWeatherForecast(processedForecast.slice(0, 4));
    } catch (error) {
      console.error("Error fetching weather data:", error);
    } finally {
      setIsWeatherLoading(false);
    }
  };

  // Process weather data into daily format
  const processWeatherData = (forecastList: any[]): WeatherDay[] => {
    let uniqueDays: { [key: string]: boolean } = {};
    const dailyForecasts: WeatherDay[] = [];

    forecastList.forEach((item) => {
      const date = new Date(item.dt * 1000);
      const dayKey = date.toDateString();

      // Only take one forecast per day (noon time preferred)
      const hour = date.getHours();
      if (
        !uniqueDays[dayKey] &&
        hour >= 12 &&
        hour <= 15 &&
        dailyForecasts.length < 5
      ) {
        uniqueDays[dayKey] = true;

        let day;
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
          day = "Today";
        } else if (date.toDateString() === tomorrow.toDateString()) {
          day = "Tomorrow";
        } else {
          day = date.toLocaleDateString("en-US", { weekday: "long" });
        }

        const formattedCondition = item.weather[0].description.replace(
          /\b\w/g,
          (c: string) => c.toUpperCase()
        );

        dailyForecasts.push({
          day,
          date: date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          temp: Math.round(item.main.temp - 273.15), // Convert Kelvin to Celsius
          condition: formattedCondition,
          icon: getWeatherIcon(item.weather[0].description),
          humidity: item.main.humidity,
          wind: item.wind.speed,
          pressure: item.main.pressure,
        });
      }
    });

    // If we couldn't find forecasts for all 5 days, process data differently
    if (dailyForecasts.length < 5) {
      uniqueDays = {}; // Reset uniqueDays
      dailyForecasts.length = 0;

      // Group by day and take the noon forecast if available or any forecast if not
      const dayGroups: { [key: string]: any[] } = {};

      forecastList.forEach((item) => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();

        if (!dayGroups[dayKey]) {
          dayGroups[dayKey] = [];
        }

        dayGroups[dayKey].push(item);
      });

      // Get up to 5 days of forecasts
      let dayCount = 0;
      for (const dayKey in dayGroups) {
        if (dayCount >= 5) break;

        // Try to find a noon forecast for this day
        const items = dayGroups[dayKey];
        let selectedItem = items[0]; // Default to first item

        for (const item of items) {
          const date = new Date(item.dt * 1000);
          const hour = date.getHours();
          if (hour >= 12 && hour <= 15) {
            selectedItem = item;
            break;
          }
        }

        const date = new Date(selectedItem.dt * 1000);
        let day;
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
          day = "Today";
        } else if (date.toDateString() === tomorrow.toDateString()) {
          day = "Tomorrow";
        } else {
          day = date.toLocaleDateString("en-US", { weekday: "long" });
        }

        dailyForecasts.push({
          day,
          date: date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          temp: Math.round(selectedItem.main.temp - 273.15), // Convert Kelvin to Celsius
          condition: selectedItem.weather[0].description,
          icon: getWeatherIcon(selectedItem.weather[0].description),
          humidity: selectedItem.main.humidity,
          wind: selectedItem.wind.speed,
          pressure: selectedItem.main.pressure,
        });

        dayCount++;
      }
    }

    return dailyForecasts;
  };

  const handleBack = () => {
    navigate("/prediction", {
      state: {
        prefill: {
          nitrogen: soilTestResults.nitrogen,
          phosphorus: soilTestResults.phosphorus,
          potassium: soilTestResults.potassium,
          ph: soilTestResults.ph,
          temperature: climateInputs.temperature,
          rainfall: climateInputs.rainfall,
          humidity: climateInputs.humidity,
        },
      },
    });
  };

  const handleDownload = () => {
    const cropName = recommendedCrop.name || "N/A";
    const info = (cropData as Record<string, any>)[cropName.toLowerCase()] || {};
    const soilReqs = info.soilRequirements || {};
    const growingConds = info.growingConditions || {};
    const cropImg = recommendedCrop.image || info.image || "";

    const parseRange = (str?: string): [number, number] | null => {
      if (!str) return null;
      const nums = str.match(/[\d.]+/g)?.map(Number);
      if (!nums || nums.length < 2) return null;
      return [nums[0], nums[1]];
    };
    const scoreFactor = (actual: number, range: [number, number] | null) => {
      if (!range) return 85;
      const [min, max] = range;
      if (actual >= min && actual <= max) return 98;
      const span = Math.max(1, max - min);
      const dist = actual < min ? min - actual : actual - max;
      return Math.max(35, Math.round(95 - (dist / span) * 45));
    };
    const getStatusBadge = (actual: number, range: [number, number] | null, unit: string) => {
      if (!range) return `<span class="opt-pill">Optimal</span>`;
      const [min, max] = range;
      if (actual < min) return `<span class="opt-pill" style="background:#fef2f2;color:#991b1b;border-color:#fecaca;">Low (+${Number((min - actual).toFixed(1))}${unit})</span>`;
      if (actual > max) return `<span class="opt-pill" style="background:#f0f9ff;color:#075985;border-color:#bae6fd;">High (-${Number((actual - max).toFixed(1))}${unit})</span>`;
      return `<span class="opt-pill">Optimal</span>`;
    };
    const reportFactors = [
      { name: "Nitrogen (N)", score: scoreFactor(soilTestResults.nitrogen, parseRange(soilReqs.nitrogen)) },
      { name: "Phosphorus (P)", score: scoreFactor(soilTestResults.phosphorus, parseRange(soilReqs.phosphorus)) },
      { name: "Potassium (K)", score: scoreFactor(soilTestResults.potassium, parseRange(soilReqs.potassium)) },
      { name: "Soil pH", score: scoreFactor(soilTestResults.ph, parseRange(soilReqs.ph)) },
      { name: "Temperature", score: scoreFactor(climateInputs.temperature, parseRange(growingConds.Temperature)) },
      { name: "Rainfall", score: scoreFactor(climateInputs.rainfall * 10, parseRange(growingConds.Rainfall)) },
      { name: "Humidity", score: scoreFactor(climateInputs.humidity, [45, 85]) },
    ];
    const reportTimeline = timeline.length > 0 ? timeline : buildDynamicCropTimeline(cropName, info);
    const reportRecs = generateGrowingRecommendations(cropName, soilTestResults, cropData);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>AgroSeason — Crop Recommendation Report (${cropName})</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
<style>
  :root {
    --amber-900: #78350f;
    --amber-700: #b45309;
    --amber-600: #d97706;
    --amber-500: #f59e0b;
    --amber-200: #fde68a;
    --amber-100: #fef3c7;
    --amber-50: #fffbeb;
    --zinc-950: #09090b;
    --zinc-900: #18181b;
    --zinc-700: #3f3f46;
    --zinc-500: #71717a;
    --zinc-200: #e4e4e7;
    --zinc-100: #f4f4f5;
    --canvas: #f9f8f6;
  }
  * { box-sizing: border-box; }
  body {
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    background: var(--canvas);
    color: var(--zinc-900);
    margin: 0;
    padding: 40px 20px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    font-variant-numeric: tabular-nums;
  }
  .page {
    max-width: 920px;
    margin: 0 auto;
    background: #ffffff;
    border-radius: 24px;
    overflow: hidden;
    box-shadow: 0 24px 60px rgba(24, 24, 27, 0.08), 0 2px 8px rgba(24, 24, 27, 0.04);
    border: 1px solid var(--zinc-200);
  }
  .topbar {
    position: relative;
    background: linear-gradient(135deg, #09090b 0%, #18181b 65%, #27272a 100%);
    color: #ffffff;
    padding: 34px 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    overflow: hidden;
    border-bottom: 3px solid var(--amber-500);
  }
  .topbar::after {
    content: "";
    position: absolute;
    right: -60px;
    top: -60px;
    width: 240px;
    height: 240px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(245, 158, 11, 0.18) 0%, rgba(245, 158, 11, 0) 70%);
    pointer-events: none;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 11.5px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: var(--amber-200);
    margin-bottom: 6px;
  }
  .brand-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--amber-500); }
  .title {
    font-family: "Plus Jakarta Sans", sans-serif;
    font-size: 26px;
    font-weight: 800;
    margin: 0;
    letter-spacing: -0.025em;
  }
  .meta { text-align: right; font-size: 13px; color: rgba(255,255,255,0.82); position: relative; z-index: 1; }
  .print-btn {
    margin-top: 10px;
    background: var(--amber-500);
    color: #09090b;
    border: none;
    padding: 9px 18px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.2s;
  }
  .print-btn:hover { background: #fbbf24; }
  .content { padding: 36px 40px; }

  .hero {
    display: flex;
    gap: 28px;
    align-items: center;
    background: linear-gradient(180deg, var(--amber-50) 0%, #ffffff 100%);
    border: 1px solid var(--amber-200);
    border-radius: 20px;
    padding: 24px;
    margin-bottom: 24px;
  }
  .hero-img-wrap {
    position: relative;
    flex-shrink: 0;
  }
  .hero img {
    width: 152px;
    height: 152px;
    object-fit: cover;
    border-radius: 16px;
    border: 3px solid #ffffff;
    box-shadow: 0 12px 28px rgba(180, 83, 9, 0.14);
    display: block;
  }
  .hero-tag {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    color: var(--amber-700);
    margin-bottom: 4px;
  }
  .hero-title-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .crop-name {
    font-family: "Plus Jakarta Sans", sans-serif;
    font-size: 32px;
    font-weight: 800;
    text-transform: capitalize;
    margin: 0;
    color: var(--zinc-950);
    letter-spacing: -0.02em;
  }
  .match-pill {
    font-family: "JetBrains Mono", monospace;
    background: linear-gradient(135deg, #b45309, #d97706);
    color: #ffffff;
    font-size: 12.5px;
    font-weight: 700;
    padding: 5px 14px;
    border-radius: 999px;
    box-shadow: 0 4px 10px rgba(180, 83, 9, 0.24);
  }
  .hero-desc { margin: 10px 0 0; font-size: 14.5px; color: var(--zinc-700); }

  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    margin-bottom: 28px;
  }
  .kpi {
    background: var(--canvas);
    border: 1px solid var(--zinc-200);
    border-radius: 14px;
    padding: 14px 16px;
  }
  .kpi-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--zinc-500); }
  .kpi-val { font-family: "JetBrains Mono", monospace; font-size: 16px; font-weight: 700; color: var(--zinc-900); margin-top: 4px; }

  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-bottom: 24px; }
  .panel {
    border: 1px solid var(--zinc-200);
    border-radius: 18px;
    padding: 22px 24px;
    background: #ffffff;
  }
  h2 {
    font-family: "Plus Jakarta Sans", sans-serif;
    font-size: 15.5px;
    font-weight: 700;
    margin: 0 0 16px;
    color: var(--zinc-900);
    display: flex;
    align-items: center;
    gap: 10px;
    letter-spacing: -0.01em;
  }
  h2::before {
    content: "";
    width: 4px;
    height: 18px;
    border-radius: 4px;
    background: linear-gradient(180deg, #f59e0b, #b45309);
    display: inline-block;
  }
  table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid var(--zinc-100); }
  th { color: var(--zinc-500); font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; }
  td:nth-child(2) { font-family: "JetBrains Mono", monospace; font-weight: 600; color: var(--zinc-900); }
  tr:last-child td { border-bottom: none; }
  .opt-pill {
    display: inline-block;
    font-family: "JetBrains Mono", monospace;
    background: var(--amber-50);
    color: var(--amber-900);
    border: 1px solid var(--amber-200);
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
  }

  .alt-list { display: grid; gap: 12px; }
  .alt-row { display: grid; grid-template-columns: 32px 130px 1fr 56px; align-items: center; gap: 12px; font-size: 14px; }
  .alt-rank {
    font-family: "JetBrains Mono", monospace;
    width: 28px; height: 28px; border-radius: 8px;
    background: var(--zinc-100); color: var(--zinc-700);
    font-size: 12px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }
  .alt-name { font-weight: 600; text-transform: capitalize; color: var(--zinc-900); }
  .bar-bg { height: 10px; background: var(--zinc-100); border-radius: 999px; overflow: hidden; }
  .bar-fill { height: 100%; background: linear-gradient(90deg, #f59e0b, #b45309); border-radius: 999px; }
  .alt-pct { font-family: "JetBrains Mono", monospace; font-weight: 700; color: var(--amber-700); text-align: right; }

  .timeline { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 12px; }
  .stage {
    border: 1px solid var(--zinc-200);
    border-radius: 14px;
    padding: 14px 16px;
    background: var(--canvas);
  }
  .stage-num { font-family: "JetBrains Mono", monospace; font-size: 11px; font-weight: 700; color: var(--amber-700); letter-spacing: 0.08em; }
  .stage-name { font-weight: 700; font-size: 13.5px; color: var(--zinc-900); margin-top: 2px; }
  .stage-dur {
    display: inline-block;
    font-size: 11px;
    background: var(--amber-100);
    color: var(--amber-900);
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    margin: 6px 0 8px;
  }
  .stage-desc { font-size: 12.5px; color: var(--zinc-500); line-height: 1.5; }

  .rec-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .rec-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 14px;
    color: var(--zinc-700);
    background: var(--canvas);
    border: 1px solid var(--zinc-200);
    padding: 12px 14px;
    border-radius: 12px;
  }
  .rec-check {
    width: 20px; height: 20px; border-radius: 50%;
    background: var(--amber-100); color: var(--amber-700);
    font-size: 12px; font-weight: 800;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0; margin-top: 1px;
  }

  .footer {
    border-top: 1px solid var(--zinc-200);
    padding: 18px 40px;
    font-size: 12px;
    color: var(--zinc-500);
    display: flex;
    justify-content: space-between;
    background: var(--canvas);
  }

  @media (max-width: 720px) {
    .content { padding: 24px 20px; }
    .topbar { padding: 24px 20px; flex-direction: column; align-items: flex-start; }
    .meta { text-align: left; }
    .hero { flex-direction: column; text-align: center; }
    .hero-title-row { justify-content: center; }
    .kpi-strip { grid-template-columns: repeat(2, 1fr); }
    .grid-2 { grid-template-columns: 1fr; }
    .footer { flex-direction: column; gap: 6px; padding: 16px 20px; }
  }
  @page {
    size: A4;
    margin: 12mm 10mm;
  }
  @media print {
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { background: #ffffff; padding: 0; margin: 0; }
    .page {
      box-shadow: none;
      border: none;
      border-radius: 0;
      overflow: visible !important;
      max-width: 100%;
    }
    .topbar {
      border-radius: 14px;
      padding: 22px 26px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .content { padding: 20px 4px; }
    .grid-2 { display: block; margin-bottom: 0; }
    .grid-2 > .panel { margin-bottom: 18px; }
    .timeline { grid-template-columns: repeat(2, 1fr); gap: 10px; }
    h2 { break-after: avoid; page-break-after: avoid; }
    .hero, .kpi-strip, .panel, .stage, .rec-item, .alt-row, tr, .footer {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .footer { border-radius: 12px; padding: 14px 20px; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
  <div class="page">
    <div class="topbar">
      <div>
        <div class="brand"><span class="brand-dot"></span> AgroSeason • Smart Crop Advisory</div>
        <h1 class="title">Crop Recommendation Report</h1>
      </div>
      <div class="meta">
        <div>${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} • ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
        <button class="print-btn no-print" onclick="window.print()">Print / Save as PDF</button>
      </div>
    </div>

    <div class="content">
      <div class="hero">
        ${cropImg ? `<div class="hero-img-wrap"><img src="${cropImg}" alt="${cropName}" /></div>` : ""}
        <div>
          <div class="hero-tag">Top Recommended Crop</div>
          <div class="hero-title-row">
            <h2 class="crop-name" style="margin:0;">${cropName}</h2>
            <span class="match-pill">${recommendedCrop.match}% Overall Match</span>
          </div>
          ${info.description ? `<p class="hero-desc">${info.description}</p>` : ""}
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi">
          <div class="kpi-label">Suitability</div>
          <div class="kpi-val">${recommendedCrop.match}% Match</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Ideal Temperature</div>
          <div class="kpi-val">${growingConds.Temperature || "—"}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Water / Rainfall</div>
          <div class="kpi-val">${growingConds.Rainfall || "—"}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Growth Cycle</div>
          <div class="kpi-val">${growingConds["Growth Period"] || "—"}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="panel">
          <h2>Soil Health Scorecard</h2>
          <table>
            <tr><th>Parameter</th><th>Measured</th><th>Ideal Range</th><th>Status</th></tr>
            <tr><td>Nitrogen (N)</td><td>${soilTestResults.nitrogen} kg/ha</td><td>${soilReqs.nitrogen || "—"}</td><td>${getStatusBadge(soilTestResults.nitrogen, parseRange(soilReqs.nitrogen), " kg/ha")}</td></tr>
            <tr><td>Phosphorus (P)</td><td>${soilTestResults.phosphorus} kg/ha</td><td>${soilReqs.phosphorus || "—"}</td><td>${getStatusBadge(soilTestResults.phosphorus, parseRange(soilReqs.phosphorus), " kg/ha")}</td></tr>
            <tr><td>Potassium (K)</td><td>${soilTestResults.potassium} kg/ha</td><td>${soilReqs.potassium || "—"}</td><td>${getStatusBadge(soilTestResults.potassium, parseRange(soilReqs.potassium), " kg/ha")}</td></tr>
            <tr><td>Soil pH</td><td>${soilTestResults.ph}</td><td>${soilReqs.ph || "—"}</td><td>${getStatusBadge(soilTestResults.ph, parseRange(soilReqs.ph), "")}</td></tr>
          </table>
        </div>

        <div class="panel">
          <h2>Ideal Growing Conditions</h2>
          <table>
            <tr><th>Condition</th><th>Requirement</th></tr>
            <tr><td>Temperature</td><td>${growingConds.Temperature || "—"}</td></tr>
            <tr><td>Rainfall</td><td>${growingConds.Rainfall || "—"}</td></tr>
            <tr><td>Growth Period</td><td>${growingConds["Growth Period"] || "—"}</td></tr>
            <tr><td>Optimal pH</td><td>${growingConds["Optimal pH"] || "—"}</td></tr>
          </table>
        </div>
      </div>

      <div class="panel" style="margin-bottom:24px;">
        <h2>Factor-by-Factor Match (7 Model Inputs)</h2>
        <div class="alt-list">
          ${reportFactors
            .map(
              (f) => `
          <div class="alt-row" style="grid-template-columns: 140px 1fr 56px;">
            <span class="alt-name" style="text-transform:none;">${f.name}</span>
            <div class="bar-bg"><div class="bar-fill" style="width:${f.score}%"></div></div>
            <span class="alt-pct">${f.score}%</span>
          </div>`
            )
            .join("")}
        </div>
      </div>

      ${alternativeCrops.length > 0 ? `
      <div class="panel" style="margin-bottom:24px;">
        <h2>Alternative Crop Matches</h2>
        <div class="alt-list">
          ${alternativeCrops
            .map(
              (c, idx) => `
          <div class="alt-row">
            <span class="alt-rank">#${idx + 2}</span>
            <span class="alt-name">${c.name}</span>
            <div class="bar-bg"><div class="bar-fill" style="width:${Math.min(100, Math.max(0, c.match))}%"></div></div>
            <span class="alt-pct">${c.match}%</span>
          </div>`
            )
            .join("")}
        </div>
      </div>` : ""}

      ${reportTimeline.length > 0 ? `
      <div class="panel" style="margin-bottom:24px;">
        <h2>Sowing-to-Harvest Timeline</h2>
        <div class="timeline">
          ${reportTimeline
            .map(
              (t, idx) => `
          <div class="stage">
            <div class="stage-num">STAGE ${String(idx + 1).padStart(2, "0")}</div>
            <div class="stage-name">${t.stage}</div>
            <div class="stage-dur">${t.duration}</div>
            <div class="stage-desc">${t.description}</div>
          </div>`
            )
            .join("")}
        </div>
      </div>` : ""}

      ${reportRecs.length > 0 ? `
      <div class="panel">
        <h2>Growing Recommendations</h2>
        <ul class="rec-list">
          ${reportRecs
            .map(
              (r) => `<li class="rec-item"><span class="rec-check">✓</span><span>${r}</span></li>`
            )
            .join("")}
        </ul>
      </div>` : ""}
    </div>

    <div class="footer">
      <span>AgroSeason — Intelligent Crop Recommendation</span>
      <span>Machine Learning Soil &amp; Climate Advisory Report</span>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `crop-prediction-${cropName.toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice("Formatted HTML report downloaded!", "success");
  };

  // Helper function to get condition icon
  const getConditionIcon = (conditionName: string) => {
    switch (conditionName) {
      case "Temperature":
        return (
          <svg
            className="h-6 w-6 text-primary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
            />
          </svg>
        );
      case "Rainfall":
        return (
          <svg
            className="h-6 w-6 text-primary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
            />
          </svg>
        );
      case "Growth Period":
        return (
          <svg
            className="h-6 w-6 text-primary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case "Optimal pH":
        return (
          <svg
            className="h-6 w-6 text-primary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        );
      default:
        return (
          <svg
            className="h-6 w-6 text-primary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
    }
  };

  // Update the handleUseMyLocation function
  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      setIsWeatherLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            // Fetch live weather data for the user's actual coordinates
            const { latitude, longitude } = position.coords;
            const geocodeURL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`;
            const geocodeResponse = await fetch(geocodeURL);

            if (geocodeResponse.ok) {
              const locationData = await geocodeResponse.json();
              if (locationData && locationData.length > 0) {
                const city = locationData[0].name;
                const country = locationData[0].country;
                setWeatherLocation(`${city}, ${country}`);
              }
            }

            const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}`;
            const forecastResponse = await fetch(forecastURL);

            if (!forecastResponse.ok) {
              throw new Error(
                `Weather API responded with status: ${forecastResponse.status}`
              );
            }

            const forecastData = await forecastResponse.json();
            const processedForecast = processWeatherData(forecastData.list);
            setWeatherForecast(processedForecast.slice(0, 4)); // Only take first 4 days
          } catch (error) {
            console.error("Error fetching weather data:", error);
            // Fall back to Madanapalle data
            await fetchWeatherData();
          } finally {
            setIsWeatherLoading(false);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          showNotice(
            "Could not get your location. Using default location (Madanapalle).",
            "info"
          );
          fetchWeatherData();
        }
      );
    } else {
      showNotice(
        "Geolocation is not supported by your browser. Using default location (Madanapalle).",
        "info"
      );
      fetchWeatherData();
    }
  };

  // Helper function to calculate distance between coordinates (using Haversine formula)
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Weather Forecast Section with enhanced animations
  const WeatherForecastSection = () => {
    if (isWeatherLoading) {
      return (
        <Card className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-6 rounded-3xl shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
                Weather Forecast
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Loading weather data...
              </p>
            </div>
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="flex justify-center items-center py-8"
          >
            <div className="h-8 w-8 border-2 border-amber-600 dark:border-amber-400 border-t-transparent rounded-full" />
          </motion.div>
        </Card>
      );
    }

    return (
      <motion.div variants={fadeInUp} initial="initial" animate="animate">
        <Card className="bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-6 rounded-3xl shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
                Weather
              </h3>
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                Forecast
              </h3>
              <div className="flex items-center">
                <svg
                  className="h-4 w-4 text-gray-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                  Madanapalle, IN
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleUseMyLocation}
              className="rounded-full px-5 gap-2"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
              </svg>
              Use My Location
            </Button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {weatherForecast.map((day, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`${
                    index === 0
                      ? ""
                      : "pt-6 border-t border-gray-100 dark:border-gray-800"
                  } group transition-all duration-200`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-gray-700 dark:group-hover:text-gray-200">
                        {day.day}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {day.date}
                      </div>
                    </div>

                    <motion.div
                      className="flex items-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center group-hover:bg-gray-200 dark:group-hover:bg-gray-700 transition-colors duration-200">
                        {getWeatherIcon(day.condition)}
                      </div>
                      <span className="text-sm ml-3 text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
                        {day.condition}
                      </span>
                    </motion.div>

                    <div className="text-right">
                      <div className="text-3xl font-bold text-gray-900 dark:text-white group-hover:text-gray-700 dark:group-hover:text-gray-200">
                        {day.temp}°C
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Humidity: {day.humidity}%
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {weatherForecast.length > 0 && (() => {
            const avgTemp = Math.round(
              weatherForecast.reduce((sum, d) => sum + (Number(d.temp) || 0), 0) /
                weatherForecast.length
            );
            const avgHumidity = Math.round(
              weatherForecast.reduce(
                (sum, d) => sum + (Number(d.humidity) || 0),
                0
              ) / weatherForecast.length
            );
            const hasRain = weatherForecast.some((d) =>
              /rain|drizzle|thunder/i.test(d.condition || "")
            );
            const cropKey = recommendedCrop.name
              .toLowerCase()
              .replace(/\s+/g, "");
            const idealTempStr =
              (cropData as Record<string, any>)[cropKey]?.growingConditions
                ?.Temperature || "";
            const tempNums = idealTempStr.match(/[\d.]+/g)?.map(Number) || [];
            let readinessNote = `Upcoming ${avgTemp}°C average temperature and ${avgHumidity}% humidity align well for field preparation.`;
            if (tempNums.length >= 2) {
              if (avgTemp < tempNums[0]) {
                readinessNote = `Forecast (${avgTemp}°C) is cooler than ${recommendedCrop.name}'s ideal ${idealTempStr} — consider delayed sowing or mulching.`;
              } else if (avgTemp > tempNums[1]) {
                readinessNote = `Forecast (${avgTemp}°C) runs warmer than ${recommendedCrop.name}'s ideal ${idealTempStr} — schedule morning irrigation.`;
              } else if (hasRain) {
                readinessNote = `Temperatures (${avgTemp}°C) sit inside ${recommendedCrop.name}'s ideal ${idealTempStr} with rain expected — ensure proper field drainage.`;
              } else {
                readinessNote = `Forecast (${avgTemp}°C, ${avgHumidity}% humidity) sits inside ${recommendedCrop.name}'s ideal ${idealTempStr} — favorable for sowing.`;
              }
            }
            return (
              <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-white/10">
                <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 p-3.5 text-xs leading-relaxed text-amber-950 dark:text-amber-200">
                  <span className="font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mr-1.5">
                    Field Readiness:
                  </span>
                  {readinessNote}
                </div>
              </div>
            );
          })()}
        </Card>
      </motion.div>
    );
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      {statusNotice && (
        <div
          className={`mb-6 rounded-2xl px-4 py-3.5 text-sm font-medium flex items-center justify-between border ${
            statusNotice.type === "success"
              ? "bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-500/25"
              : statusNotice.type === "error"
              ? "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800"
              : "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800"
          }`}
        >
          <span>{statusNotice.message}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="ml-4 opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
      <motion.div
        variants={fadeInUp}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8 pb-6 border-b border-zinc-200 dark:border-white/10"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-[0.16em] bg-amber-100/80 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-600 dark:bg-amber-400" />
            Crop Advisory
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Prediction Results
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Top crop recommendations ranked for your soil nutrients and local weather
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={handleDownload}
            className="rounded-full px-5"
          >
            Download Report
          </Button>
          <Button
            variant="ghost"
            onClick={handleBack}
            className="rounded-full px-5 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10"
          >
            <svg
              className="h-4 w-4 mr-1.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Edit Parameters
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={fadeInUp} className="lg:col-span-2">
          {/* Main Recommendation Card */}
          <div className="group relative overflow-hidden mb-6 bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 rounded-3xl shadow-xl shadow-zinc-950/5 dark:shadow-black/50 transition-all duration-500 hover:shadow-2xl">
            <div className="relative overflow-hidden">
              <img
                src={recommendedCrop.image}
                alt={recommendedCrop.name}
                className="w-full h-107 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
            </div>
            <div className="absolute top-4 left-4 bg-zinc-950/75 text-amber-300 border border-amber-400/30 backdrop-blur-md rounded-full px-3.5 py-1.5 flex items-center text-xs font-semibold uppercase tracking-wider">
              <svg
                className="h-4 w-4 text-amber-400 mr-1.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                />
              </svg>
              Top Recommendation
            </div>
            <div className="absolute top-4 right-4 bg-zinc-950/80 text-amber-400 border border-amber-400/30 backdrop-blur-md rounded-full w-16 h-16 flex items-center justify-center font-mono-metric font-bold text-lg shadow-lg">
              {recommendedCrop.match}%
            </div>
            <div className="p-6 sm:p-8">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-6 text-zinc-900 dark:text-white">
                {recommendedCrop.name}
              </h2>

              <div className="bg-zinc-50 dark:bg-[#18181D] border border-zinc-200 dark:border-white/10 rounded-2xl p-6 mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                      Overall Match
                    </h4>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      Combined score based on your soil nutrients and weather
                      conditions
                    </p>
                  </div>
                  <div className="font-mono-metric text-4xl font-extrabold text-amber-700 dark:text-amber-400">
                    {recommendedCrop.match}%
                  </div>
                </div>
                <div className="relative h-3 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-500 dark:to-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${recommendedCrop.match}%` }}
                  ></div>
                </div>
              </div>

              <h3 className="font-display text-lg font-bold mb-4 text-zinc-900 dark:text-white">
                Ideal Growing Conditions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {growthConditions.map((condition, index) => (
                  <div
                    key={index}
                    className="bg-zinc-50 dark:bg-[#18181D] border border-zinc-200/80 dark:border-white/10 rounded-2xl p-4 text-center group/item hover:border-amber-500/35 transition-all duration-200"
                  >
                    <div className="flex justify-center mb-3">
                      <div className="p-2.5 rounded-xl bg-amber-100/80 dark:bg-amber-500/15 group-hover/item:bg-amber-200/70 dark:group-hover/item:bg-amber-500/25 transition-colors duration-200">
                        <motion.div
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 0.5 }}
                          className="text-amber-700 dark:text-amber-400"
                        >
                          {condition.icon}
                        </motion.div>
                      </div>
                    </div>
                    <div className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                      {condition.name}
                    </div>
                    <div className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      {condition.value}
                    </div>
                  </div>
                ))}
              </div>

              <GrowingRecommendations
                cropName={recommendedCrop.name}
                soilData={soilTestResults}
                cropData={cropData}
              />

              {/* Soil Health Scorecard & Factor Breakdown */}
              {(() => {
                const cropKey = recommendedCrop.name
                  .toLowerCase()
                  .replace(/\s+/g, "");
                const info = (cropData as Record<string, any>)[cropKey] || {};
                const reqs = info.soilRequirements || {};
                const conds = info.growingConditions || {};

                const parseRange = (str?: string): [number, number] | null => {
                  if (!str) return null;
                  const nums = str.match(/[\d.]+/g)?.map(Number);
                  if (!nums || nums.length < 2) return null;
                  return [nums[0], nums[1]];
                };

                const computeScore = (
                  actual: number,
                  range: [number, number] | null
                ) => {
                  if (!range) return 85;
                  const [min, max] = range;
                  if (actual >= min && actual <= max) return 98;
                  const span = Math.max(1, max - min);
                  const dist = actual < min ? min - actual : actual - max;
                  return Math.max(35, Math.round(95 - (dist / span) * 45));
                };

                const scorecardRows = [
                  {
                    label: "Nitrogen (N)",
                    actual: soilTestResults.nitrogen,
                    unit: "kg/ha",
                    ideal: reqs.nitrogen || "—",
                    range: parseRange(reqs.nitrogen),
                  },
                  {
                    label: "Phosphorus (P)",
                    actual: soilTestResults.phosphorus,
                    unit: "kg/ha",
                    ideal: reqs.phosphorus || "—",
                    range: parseRange(reqs.phosphorus),
                  },
                  {
                    label: "Potassium (K)",
                    actual: soilTestResults.potassium,
                    unit: "kg/ha",
                    ideal: reqs.potassium || "—",
                    range: parseRange(reqs.potassium),
                  },
                  {
                    label: "Soil pH",
                    actual: soilTestResults.ph,
                    unit: "",
                    ideal: reqs.ph || "—",
                    range: parseRange(reqs.ph),
                  },
                ];

                const factorBars = [
                  ...scorecardRows.map((r) => ({
                    name: r.label,
                    score: computeScore(r.actual, r.range),
                  })),
                  {
                    name: "Temperature",
                    score: computeScore(
                      climateInputs.temperature,
                      parseRange(conds.Temperature)
                    ),
                  },
                  {
                    name: "Rainfall",
                    score: computeScore(
                      climateInputs.rainfall * 10,
                      parseRange(conds.Rainfall)
                    ),
                  },
                  {
                    name: "Humidity",
                    score: computeScore(climateInputs.humidity, [45, 85]),
                  },
                ];

                return (
                  <div className="mt-8 space-y-8">
                    {/* Soil Health Scorecard */}
                    <div>
                      <h3 className="font-display text-lg font-bold mb-3 text-zinc-900 dark:text-white">
                        Soil Health Scorecard
                      </h3>
                      <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181D]">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-zinc-200 dark:border-white/10 text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                              <th className="py-3 px-4 font-semibold">Nutrient / pH</th>
                              <th className="py-3 px-4 font-semibold">Your Input</th>
                              <th className="py-3 px-4 font-semibold">Ideal Range</th>
                              <th className="py-3 px-4 font-semibold text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-200/70 dark:divide-white/10">
                            {scorecardRows.map((row) => {
                              let statusLabel = "Optimal";
                              let statusClass =
                                "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300";
                              let gapText = "";
                              if (row.range) {
                                const [min, max] = row.range;
                                if (row.actual < min) {
                                  statusLabel = "Low";
                                  statusClass =
                                    "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300";
                                  gapText = `+${Number((min - row.actual).toFixed(1))}${row.unit ? ` ${row.unit}` : ""}`;
                                } else if (row.actual > max) {
                                  statusLabel = "High";
                                  statusClass =
                                    "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300";
                                  gapText = `-${Number((row.actual - max).toFixed(1))}${row.unit ? ` ${row.unit}` : ""}`;
                                }
                              }
                              return (
                                <tr key={row.label}>
                                  <td className="py-3 px-4 font-medium text-zinc-900 dark:text-zinc-100">
                                    {row.label}
                                  </td>
                                  <td className="py-3 px-4 font-mono-metric font-semibold text-zinc-800 dark:text-zinc-200">
                                    {row.actual}
                                    {row.unit ? ` ${row.unit}` : ""}
                                  </td>
                                  <td className="py-3 px-4 font-mono-metric text-zinc-600 dark:text-zinc-400">
                                    {row.ideal}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <span
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusClass}`}
                                    >
                                      {statusLabel}
                                      {gapText && (
                                        <span className="font-mono-metric opacity-80">
                                          ({gapText})
                                        </span>
                                      )}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Why This Crop? Factor Breakdown */}
                    <div>
                      <h3 className="font-display text-lg font-bold mb-3 text-zinc-900 dark:text-white">
                        Factor-by-Factor Match
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181D] p-4">
                        {factorBars.map((f) => (
                          <div key={f.name} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-medium">
                              <span className="text-zinc-700 dark:text-zinc-300">
                                {f.name}
                              </span>
                              <span className="font-mono-metric font-bold text-amber-700 dark:text-amber-400">
                                {f.score}%
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-500 dark:to-amber-400"
                                style={{ width: `${f.score}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Cultivation Timeline */}
              {timeline && timeline.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-display text-lg font-bold mb-3 text-zinc-900 dark:text-white">
                    Sowing-to-Harvest Timeline
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {timeline.map((step, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181D] p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-metric text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                            Stage {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-mono-metric text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300">
                            {step.duration}
                          </span>
                        </div>
                        <div className="font-display font-bold text-sm text-zinc-900 dark:text-white">
                          {step.stage}
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeInUp}>
          {/* Top Crop Matches Card */}
          <div className="mb-6 rounded-3xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
                Top 3 Crop Matches
              </h3>
            </div>

            {/* Main crop comparison section */}
            <div className="space-y-4">
              {[
                { ...recommendedCrop, source: "Top ML Match" },
                ...alternativeCrops
                  .filter((crop) => crop.name !== recommendedCrop.name)
                  .sort((a, b) => b.match - a.match)
                  .slice(0, 2),
              ].map((crop, index) => {
                const isRecommended = crop.name === recommendedCrop.name;
                const cropKey = crop.name.toLowerCase().replace(/\s+/g, "");
                const info = (cropData as Record<string, any>)[cropKey] || {};
                const conds = info.growingConditions || {};
                const soilReqs = info.soilRequirements || {};
                const isExpanded = selectedCrop
                  ? selectedCrop === crop.name
                  : isRecommended;
                const barClass =
                  index === 0
                    ? "bg-amber-600 dark:bg-amber-400"
                    : index === 1
                    ? "bg-sky-600 dark:bg-sky-400"
                    : "bg-violet-600 dark:bg-violet-400";
                const scoreTextClass =
                  index === 0
                    ? "text-amber-700 dark:text-amber-400"
                    : index === 1
                    ? "text-sky-600 dark:text-sky-400"
                    : "text-violet-600 dark:text-violet-400";

                return (
                  <div
                    key={crop.name}
                    className={`p-4 rounded-2xl border ${
                      isRecommended
                        ? "border-amber-500/50 bg-amber-50/50 dark:bg-amber-500/10"
                        : "border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-[#18181D]"
                    } transition-colors cursor-pointer`}
                    onClick={() =>
                      setSelectedCrop(
                        selectedCrop === crop.name ? null : crop.name
                      )
                    }
                  >
                    <div className="flex items-center justify-between mb-2.5 gap-2">
                      <div className="flex items-center min-w-0">
                        <div className="h-9 w-9 rounded-full overflow-hidden border border-zinc-200 dark:border-white/15 mr-2.5 flex-shrink-0">
                          <img
                            src={info?.image || cropData["wheat"].image}
                            alt={crop.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                cropData["wheat"].image;
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-base text-zinc-900 dark:text-white capitalize">
                              {crop.name}
                            </span>
                            {isRecommended ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300">
                                Top Pick
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                                {crop.source || `#${index + 1} Match`}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`font-mono-metric text-lg font-bold shrink-0 ${scoreTextClass}`}
                      >
                        {crop.match}%
                      </div>
                    </div>

                    {/* Overall match bar */}
                    <div className="mb-3">
                      <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barClass}`}
                          style={{ width: `${crop.match}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Short agronomic summary (expands fully when clicked) */}
                    {info.description && (
                      <p
                        className={`text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-3 ${
                          isExpanded ? "" : "line-clamp-2"
                        }`}
                      >
                        {info.description}
                      </p>
                    )}

                    {/* Quick metric chips always visible */}
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-mono-metric">
                      {conds.Temperature && (
                        <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300">
                          {conds.Temperature}
                        </span>
                      )}
                      {conds.Rainfall && (
                        <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300">
                          {conds.Rainfall}
                        </span>
                      )}
                      {conds["Optimal pH"] && (
                        <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300">
                          pH {conds["Optimal pH"]}
                        </span>
                      )}
                    </div>

                    {/* Expanded details on click (defaults to top pick) */}
                    {isExpanded && (
                      <div className="mt-3.5 space-y-3 border-t pt-3.5 border-zinc-200/80 dark:border-white/10">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-0.5">
                            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                              Growth Period
                            </h4>
                            <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                              {conds["Growth Period"] || "N/A"}
                            </p>
                          </div>
                          <div className="space-y-0.5">
                            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                              Ideal N-P-K
                            </h4>
                            <p className="font-mono-metric text-xs font-medium text-zinc-800 dark:text-zinc-200">
                              {soilReqs.nitrogen
                                ? `${soilReqs.nitrogen.replace(" kg/ha", "")} / ${soilReqs.phosphorus?.replace(" kg/ha", "") || "—"} / ${soilReqs.potassium?.replace(" kg/ha", "") || "—"}`
                                : "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-white/10 flex flex-wrap gap-3 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-600 dark:bg-amber-400 mr-1.5"></span>
                <span>Top Crop</span>
              </div>
              <div className="flex items-center">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-600 dark:bg-sky-400 mr-1.5"></span>
                <span>Second most suitable</span>
              </div>
              <div className="flex items-center">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-600 dark:bg-violet-400 mr-1.5"></span>
                <span>Third most suitable</span>
              </div>
            </div>
          </div>

          {/* Weather Forecast */}
          <WeatherForecastSection />
        </motion.div>
      </div>
    </motion.div>
  );
};
