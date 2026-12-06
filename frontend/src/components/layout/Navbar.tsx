import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { SunMedium, Sun, Moon, Menu, X } from "lucide-react";
import { Button } from "../ui/Button";
import { ROUTES } from "../../utils/constants";
import { getTheme, setTheme } from "../../utils/helpers";

export const Navbar = () => {
  const { isSignedIn, signOut } = useAuth();
  const navigate = useNavigate();
  const [currentTheme, setCurrentTheme] = useState<"light" | "dark">("dark");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    setCurrentTheme(getTheme());
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 780) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleTheme = () => {
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    setCurrentTheme(newTheme);
  };

  const navItems = [
    { name: "Overview", path: ROUTES.HOME },
    { name: "Prediction", path: ROUTES.PREDICTION },
    { name: "Training", path: ROUTES.TRAINING },
  ];

  return (
    <>
      <div className="sticky top-0 z-40 pt-4 px-4 sm:px-6">
        <header
          className={`max-w-6xl mx-auto rounded-full border transition-all duration-300 ${
            isScrolled
              ? "bg-white/60 dark:bg-[#121215]/55 backdrop-blur-2xl border-zinc-200/80 dark:border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.10)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.65)] ring-1 ring-black/[0.03] dark:ring-white/[0.06]"
              : "bg-white/90 dark:bg-[#121215]/85 backdrop-blur-md border-zinc-200 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
          }`}
        >
          <div className="px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
            {/* Brand */}
            <NavLink to={ROUTES.HOME} className="flex items-center gap-2.5 shrink-0">
              <div className="h-9 w-9 rounded-full bg-amber-700 dark:bg-amber-500 flex items-center justify-center text-white dark:text-zinc-950 shadow-sm">
                <SunMedium className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display font-bold text-base sm:text-lg tracking-tight text-zinc-900 dark:text-white">
                  Agro<span className="text-amber-700 dark:text-amber-400">Season</span>
                </span>
                <span className="hidden lg:block text-[10px] font-medium tracking-wider uppercase text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Smart Crop Advisory
                </span>
              </div>
            </NavLink>

            {/* Center Navigation Pills */}
            <nav className="hidden md:flex items-center gap-1 bg-zinc-100/80 dark:bg-zinc-900/90 p-1 rounded-full border border-zinc-200/80 dark:border-white/5">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    `px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-white dark:bg-zinc-800 text-amber-800 dark:text-amber-400 shadow-sm"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>

            {/* Right Controls */}
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="h-9 w-9 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Toggle theme"
              >
                {currentTheme === "dark" ? (
                  <Sun className="h-4.5 w-4.5" />
                ) : (
                  <Moon className="h-4.5 w-4.5" />
                )}
              </button>

              {isSignedIn ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full px-4"
                  onClick={async () => {
                    await signOut();
                    navigate(ROUTES.LOGIN);
                  }}
                >
                  Logout
                </Button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full px-4"
                    onClick={() => navigate(ROUTES.LOGIN)}
                  >
                    Login
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="rounded-full px-4"
                    onClick={() => navigate(ROUTES.REGISTER)}
                  >
                    Sign Up
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center gap-1">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10"
                aria-label="Toggle theme"
              >
                {currentTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <button
                type="button"
                className="p-2 rounded-full text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/10"
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
          />
          <div className="relative mx-4 mt-20 rounded-2xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/10 p-4 shadow-xl space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? "bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-zinc-200 dark:border-white/10 flex flex-col gap-2">
              {isSignedIn ? (
                <Button
                  variant="outline"
                  className="w-full rounded-xl"
                  onClick={async () => {
                    setIsMenuOpen(false);
                    await signOut();
                    navigate(ROUTES.LOGIN);
                  }}
                >
                  Logout
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="w-full rounded-xl"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate(ROUTES.LOGIN);
                    }}
                  >
                    Login
                  </Button>
                  <Button
                    variant="primary"
                    className="w-full rounded-xl"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate(ROUTES.REGISTER);
                    }}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
