import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { SunMedium, Sun, Moon, ShieldCheck, ArrowRight, Check } from "lucide-react";
import { ROUTES } from "../../utils/constants";
import { getTheme, setTheme } from "../../utils/helpers";

type AuthMode = "login" | "register";

interface AuthProps {
  initialMode?: AuthMode;
}

const loginBackground = "/images/login.png";
const registerBackground = "/images/signup.png";

export const Auth = ({ initialMode = "login" }: AuthProps) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [currentTheme, setCurrentTheme] = useState<"light" | "dark">("dark");

  const { isLoading, error, login, register, resetAuthState } = useAuth();

  useEffect(() => {
    setCurrentTheme(getTheme());
  }, []);

  useEffect(() => {
    resetAuthState();
    setValidationError(null);
    setFullName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setRememberMe(false);
  }, [mode, resetAuthState]);

  const toggleTheme = () => {
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    setCurrentTheme(newTheme);
  };

  const toggleMode = () => {
    setMode(mode === "login" ? "register" : "login");
  };

  const validateForm = (): boolean => {
    setValidationError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setValidationError("Please enter a valid email address");
      return false;
    }

    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters long");
      return false;
    }

    if (mode === "register") {
      if (fullName.trim().length < 3) {
        setValidationError("Please enter your full name");
        return false;
      }

      if (password !== confirmPassword) {
        setValidationError("Passwords do not match");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (mode === "login") {
      await login(email, password, rememberMe);
    } else {
      await register(fullName, email, password);
    }
  };

  const formTitle = mode === "login" ? "Sign In" : "Create Account";
  const welcomeText =
    mode === "login" ? "Welcome Back." : "Join AgroSeason.";
  const subtitleText =
    mode === "login"
      ? "Sign in to continue analyzing your soil, saving crop advisories, and training custom models."
      : "Create an account to get data-driven crop recommendations tailored to your soil and local weather.";
  const switchText =
    mode === "login" ? "Don't have an account?" : "Already have an account?";
  const switchAction = mode === "login" ? "Create account" : "Sign in";
  const buttonText = mode === "login" ? "Sign In" : "Create Account";

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Left side - Photography & Editorial Overlay */}
      <div className="relative hidden w-1/2 bg-zinc-950 lg:block overflow-hidden">
        <img
          src={mode === "login" ? loginBackground : registerBackground}
          alt="Golden agricultural landscape"
          className="h-full w-full object-cover transition-transform duration-1000 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/45 to-zinc-950/25 p-12 flex flex-col justify-between text-white">
          <Link to={ROUTES.HOME} className="inline-flex items-center gap-2.5 w-fit">
            <div className="h-9 w-9 rounded-full bg-amber-500 flex items-center justify-center text-zinc-950 shadow-sm">
              <SunMedium className="h-4.5 w-4.5" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-white">
              Agro<span className="text-amber-400">Season</span>
            </span>
          </Link>

          <div className="space-y-4 max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-[0.16em] bg-amber-500/20 text-amber-300 border border-amber-400/30 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Smart Crop Advisory
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight leading-tight">
              {welcomeText}
            </h1>
            <p className="text-base text-zinc-200 leading-relaxed">
              {subtitleText}
            </p>

            <div className="flex items-center gap-2.5 pt-2 text-sm text-zinc-300">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 border border-amber-400/30">
                <Check className="h-3.5 w-3.5 text-amber-400" />
              </div>
              Secure, encrypted authentication
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-7">
          {/* Top Brand + Theme Switcher */}
          <div className="flex items-center justify-between">
            <Link to={ROUTES.HOME} className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-amber-700 dark:bg-amber-500 flex items-center justify-center text-white dark:text-zinc-950 shadow-sm">
                <SunMedium className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display font-bold text-lg tracking-tight text-zinc-900 dark:text-white">
                  Agro<span className="text-amber-700 dark:text-amber-400">Season</span>
                </span>
                <span className="text-[10px] font-medium tracking-wider uppercase text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Smart Crop Advisory
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="h-9 w-9 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {currentTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 shadow-xl shadow-zinc-950/5 dark:shadow-black/50 space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-100/80 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-500/20 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
                  {formTitle}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {mode === "login"
                    ? "Sign in to access Prediction Studio and Training Lab"
                    : "Create your AgroSeason account"}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                  >
                    Full Name
                  </label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Email Address
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder={
                    mode === "login" ? "Enter your password" : "Create password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {mode === "register" && (
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                  >
                    Confirm Password
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              )}

              {mode === "login" && (
                <div className="flex items-center pt-1">
                  <input
                    id="remember"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 accent-amber-600 dark:accent-amber-500 cursor-pointer"
                  />
                  <label
                    htmlFor="remember"
                    className="ml-2 block text-sm text-zinc-600 dark:text-zinc-400 cursor-pointer"
                  >
                    Remember me for 30 days
                  </label>
                </div>
              )}

              {validationError && (
                <div className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 p-3 text-sm text-red-700 dark:text-red-300">
                  {validationError}
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 p-3 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full rounded-full gap-2 mt-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  "Processing..."
                ) : (
                  <>
                    {buttonText}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="text-center text-sm pt-2 border-t border-zinc-200 dark:border-white/10">
              <span className="text-zinc-500 dark:text-zinc-400">
                {switchText}
              </span>{" "}
              <button
                onClick={toggleMode}
                className="font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                type="button"
              >
                {switchAction}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
