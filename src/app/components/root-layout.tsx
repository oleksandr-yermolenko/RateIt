import { Outlet, Link, useLocation, useNavigate, useSearchParams } from "react-router";
import {
  Film,
  Music,
  Gamepad2,
  BookOpen,
  Star,
  Info,
  Tv,
  Search,
  Loader2,
  LayoutGrid,
  ChevronDown,
  X,
  Bookmark,
  ArrowUp,
} from "lucide-react";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { AuthModal } from "./AuthModal";
import { EditProfileModal } from "./EditProfileModal";
import { ProfileMenu } from "./ProfileMenu";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { OPEN_AUTH_MODAL_EVENT, useAuth } from "../context/AuthContext";
import { useBookmarks } from "../context/BookmarksContext";
import { useLanguage } from "../context/LanguageContext";
import type { TranslationKey } from "../../lib/i18n/translations";

const CATEGORY_ITEMS: { path: string; labelKey: TranslationKey; icon: typeof Film }[] = [
  { path: "/movies", labelKey: "nav.movies", icon: Film },
  { path: "/tvshows", labelKey: "nav.tvshows", icon: Tv },
  { path: "/music", labelKey: "nav.music", icon: Music },
  { path: "/games", labelKey: "nav.games", icon: Gamepad2 },
  { path: "/books", labelKey: "nav.books", icon: BookOpen },
];

const ROUTE_TITLE_KEYS: Record<string, TranslationKey> = {
  "/": "title.home",
  "/movies": "title.movies",
  "/tvshows": "title.tvshows",
  "/music": "title.music",
  "/games": "title.games",
  "/books": "title.books",
  "/bookmarks": "title.bookmarks",
  "/about": "title.about",
  "/my-reviews": "title.myReviews",
  "/achievements": "title.achievements",
  "/moderator": "title.moderator",
};

export function RootLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, logout } = useAuth();
  const { bookmarks } = useBookmarks();
  const { lang, setLang, t } = useLanguage();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const catalogMenuRef = useRef<HTMLDivElement>(null);
  const headerSearchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);

  // Показ кнопки «Догори» після прокрутки
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 450);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Глобальний тригер відкриття модалки авторизації (наприклад, із ReviewForm)
  useEffect(() => {
    const handleOpenAuthModal = (event: Event) => {
      const customEvent = event as CustomEvent<{ mode?: "login" | "register" }>;
      const mode = customEvent.detail?.mode === "register" ? "register" : "login";
      setAuthMode(mode);
      setIsAuthModalOpen(true);
    };

    window.addEventListener(OPEN_AUTH_MODAL_EVENT, handleOpenAuthModal);
    return () => window.removeEventListener(OPEN_AUTH_MODAL_EVENT, handleOpenAuthModal);
  }, []);

  // Скрол нагору при переході між сторінками
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  // Динамічний <title> з урахуванням активної мови
  useEffect(() => {
    const titleKey = ROUTE_TITLE_KEYS[location.pathname];
    if (titleKey) {
      document.title = t(titleKey);
    }
  }, [location.pathname, t]);

  // Глобальний шорткат / або Cmd+K (Ctrl+K) для фокусу на пошук
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const isSlash = event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && !isTyping;

      if (!isCmdK && !isSlash) return;

      event.preventDefault();
      const pageSearch = document.querySelector<HTMLInputElement>("[data-search-input]");
      if (pageSearch) {
        pageSearch.focus();
        pageSearch.select();
      } else if (headerSearchRef.current) {
        headerSearchRef.current.focus();
        headerSearchRef.current.select();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Синхронізуємо верхній пошук із ?q= коли на головній
  useEffect(() => {
    if (location.pathname === "/") {
      setHeaderSearch(searchParams.get("q") || "");
    }
  }, [location.pathname, searchParams]);

  // Закриваємо меню каталогу та мобільний пошук при зміні сторінки
  useEffect(() => {
    setIsCatalogOpen(false);
    setIsMobileSearchOpen(false);
  }, [location.pathname]);

  // Автофокус на мобільний пошук при відкритті
  useEffect(() => {
    if (isMobileSearchOpen) {
      mobileSearchRef.current?.focus();
    }
  }, [isMobileSearchOpen]);

  // Закриваємо меню каталогу по кліку поза ним або Escape
  useEffect(() => {
    if (!isCatalogOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (catalogMenuRef.current && !catalogMenuRef.current.contains(event.target as Node)) {
        setIsCatalogOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsCatalogOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCatalogOpen]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleHeaderSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsMobileSearchOpen(false);
    const trimmed = headerSearch.trim();
    if (trimmed) {
      navigate(`/?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/");
    }
  };

  const handleClearHeaderSearch = () => {
    setHeaderSearch("");
    if (location.pathname === "/" && searchParams.has("q")) {
      navigate("/");
    }
  };

  const openAuthModal = (mode: "login" | "register") => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const switchAuthMode = () => {
    setAuthMode(authMode === "login" ? "register" : "login");
  };

  const activeCategory = CATEGORY_ITEMS.find((item) => location.pathname.startsWith(item.path));

  return (
    <div className="min-h-screen bg-black flex flex-col overflow-x-clip">
      {/* Header */}
      <header className="border-b border-zinc-800/50 sticky top-0 z-50 bg-black/85 backdrop-blur-xl">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8">
          {/* Single-row Mobile Search Overlay (replaces mobile nav bar while active; 16px font prevents iOS Safari auto-zoom) */}
          {isMobileSearchOpen && location.pathname !== "/" ? (
            <form
              onSubmit={handleHeaderSearchSubmit}
              className="md:hidden flex items-center gap-2 h-14 sm:h-16"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-500 pointer-events-none" />
                <Input
                  ref={mobileSearchRef}
                  type="text"
                  value={headerSearch}
                  onChange={(e) => setHeaderSearch(e.target.value)}
                  placeholder={t("nav.searchPlaceholder")}
                  className="pl-10 pr-9 h-9 text-base bg-zinc-900/80 border-zinc-800 text-white placeholder:text-zinc-500 font-light focus:border-zinc-600 rounded-xl"
                />
                {headerSearch && (
                  <button
                    type="button"
                    onClick={handleClearHeaderSearch}
                    aria-label={t("common.clearSearch")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsMobileSearchOpen(false)}
                aria-label={t("common.close")}
                className="shrink-0 inline-flex items-center justify-center size-9 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900/60 transition-colors"
              >
                <X className="size-5" />
              </button>
            </form>
          ) : null}

          <div
            className={`${
              isMobileSearchOpen && location.pathname !== "/" ? "hidden md:flex" : "flex"
            } items-center justify-between gap-2 sm:gap-4 h-14 sm:h-16 md:h-20`}
          >
            {/* Left: Logo + Catalog Dropdown */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <Link to="/" className="flex items-center gap-2 group shrink-0">
                <div className="relative">
                  <Star className="size-5 sm:size-6 text-white transition-transform group-hover:scale-110" />
                  <Star className="size-5 sm:size-6 text-white absolute inset-0 blur-sm opacity-50" />
                </div>
                <span className="text-xl font-light tracking-wide text-white hidden sm:inline">
                  RateIt
                </span>
              </Link>

              {/* Catalog Dropdown */}
              <div className="relative" ref={catalogMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsCatalogOpen((prev) => !prev)}
                  className={`flex items-center gap-1.5 sm:gap-2 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg text-sm font-light border transition-colors ${
                    isCatalogOpen || activeCategory
                      ? "bg-zinc-900 text-white border-zinc-700"
                      : "bg-zinc-950/60 text-zinc-300 border-zinc-800/80 hover:text-white hover:border-zinc-700"
                  }`}
                >
                  <LayoutGrid className="size-4" />
                  <span className="hidden sm:inline">
                    {activeCategory ? t(activeCategory.labelKey) : t("nav.catalog")}
                  </span>
                  <ChevronDown
                    className={`size-3.5 text-zinc-400 transition-transform ${
                      isCatalogOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isCatalogOpen && (
                  <div className="absolute left-0 mt-2 w-52 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50 py-1.5">
                    {CATEGORY_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname.startsWith(item.path);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          className={`flex items-center gap-3 px-4 py-2.5 text-sm font-light transition-colors ${
                            isActive
                              ? "text-white bg-zinc-800/70"
                              : "text-zinc-300 hover:text-white hover:bg-zinc-900"
                          }`}
                        >
                          <Icon className="size-4 text-zinc-400" />
                          <span>{t(item.labelKey)}</span>
                        </Link>
                      );
                    })}

                    <div className="h-px bg-zinc-800 my-1.5" />

                    <Link
                      to="/about"
                      className={`flex items-center gap-3 px-4 py-2.5 text-sm font-light transition-colors ${
                        location.pathname === "/about"
                          ? "text-white bg-zinc-800/70"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                      }`}
                    >
                      <Info className="size-4 text-zinc-500" />
                      <span>{t("nav.about")}</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Center: Global Search Bar on md+ (hidden on home where search is hero-centered) */}
            {location.pathname !== "/" ? (
              <form
                onSubmit={handleHeaderSearchSubmit}
                className="hidden md:block flex-1 min-w-0 max-w-xl"
              >
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-500 pointer-events-none" />
                  <Input
                    ref={headerSearchRef}
                    type="text"
                    value={headerSearch}
                    onChange={(e) => setHeaderSearch(e.target.value)}
                    placeholder={t("nav.searchPlaceholder")}
                    className="pl-10 pr-14 h-10 text-sm bg-zinc-900/70 border-zinc-800/80 text-white placeholder:text-zinc-500 font-light focus:border-zinc-600 rounded-xl"
                  />
                  {headerSearch ? (
                    <button
                      type="button"
                      onClick={handleClearHeaderSearch}
                      aria-label={t("common.clearSearch")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors"
                    >
                      <X className="size-3.5" />
                    </button>
                  ) : (
                    <kbd className="inline-flex items-center absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] text-zinc-500 bg-zinc-950 border border-zinc-800 rounded pointer-events-none">
                      ⌘K
                    </kbd>
                  )}
                </div>
              </form>
            ) : (
              <div className="hidden md:block flex-1" />
            )}

            {/* Right: Mobile Search Trigger + Language Toggle + Bookmarks + Auth / Profile */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {location.pathname !== "/" && (
                <button
                  type="button"
                  onClick={() => setIsMobileSearchOpen((prev) => !prev)}
                  aria-label={t("nav.searchPlaceholder")}
                  className={`md:hidden inline-flex items-center justify-center size-8 sm:size-9 rounded-lg border transition-colors ${
                    isMobileSearchOpen
                      ? "bg-zinc-900 text-white border-zinc-700"
                      : "border-transparent text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                  }`}
                >
                  {isMobileSearchOpen ? (
                    <X className="size-4" />
                  ) : (
                    <Search className="size-4" />
                  )}
                </button>
              )}

              {/* UA / EN Switcher */}
              <div
                role="group"
                aria-label="Language"
                className="inline-flex items-center h-8 sm:h-9 p-0.5 rounded-lg bg-zinc-950/80 border border-zinc-800/80 text-[11px] sm:text-xs"
              >
                <button
                  type="button"
                  onClick={() => setLang("uk")}
                  className={`px-1.5 sm:px-2 h-full rounded-md font-light transition-colors ${
                    lang === "uk"
                      ? "bg-white text-black font-normal"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  UA
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`px-1.5 sm:px-2 h-full rounded-md font-light transition-colors ${
                    lang === "en"
                      ? "bg-white text-black font-normal"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  EN
                </button>
              </div>

              <Link
                to="/bookmarks"
                title={t("nav.bookmarks")}
                aria-label={t("nav.bookmarks")}
                className={`relative inline-flex items-center justify-center h-8 sm:h-9 px-2 sm:px-2.5 rounded-lg border transition-colors ${
                  location.pathname === "/bookmarks"
                    ? "bg-zinc-900 text-white border-zinc-700"
                    : "border-transparent text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                }`}
              >
                <Bookmark className="size-4" />
                {bookmarks.length > 0 && (
                  <span className="ml-1 text-xs font-light text-zinc-300">
                    {bookmarks.length}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <ProfileMenu
                  onEditProfile={() => setIsEditProfileOpen(true)}
                  onMyReviews={() => navigate("/my-reviews")}
                  onAchievements={() => navigate("/achievements")}
                  onModeratorPanel={() => navigate("/moderator")}
                  onLogout={handleLogout}
                />
              ) : (
                <>
                  <Button
                    onClick={() => openAuthModal("login")}
                    variant="ghost"
                    className="text-zinc-400 hover:text-white hover:bg-zinc-900/50 font-light h-8 sm:h-9 px-2.5 sm:px-3 text-xs sm:text-sm"
                  >
                    {t("nav.login")}
                  </Button>
                  <Button
                    onClick={() => openAuthModal("register")}
                    className="bg-white text-black hover:bg-zinc-200 font-light h-9 px-3.5 rounded-lg text-sm hidden sm:inline-flex"
                  >
                    {t("nav.register")}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
              <Loader2 className="size-10 text-zinc-600 animate-spin" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 mt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-light text-zinc-500">
            <Link to="/" className="hover:text-white transition-colors">
              {t("nav.home")}
            </Link>
            {CATEGORY_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="hover:text-white transition-colors"
              >
                {t(item.labelKey)}
              </Link>
            ))}
            <Link to="/bookmarks" className="hover:text-white transition-colors">
              {t("nav.bookmarks")}
            </Link>
            <Link to="/about" className="hover:text-white transition-colors">
              {t("nav.about")}
            </Link>
          </nav>
          <div className="text-zinc-600 text-sm font-light">© 2026 RateIt</div>
        </div>
      </footer>

      {/* Back to top */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={t("common.backToTop")}
          title={t("common.backToTop")}
          className="fixed bottom-6 right-6 z-40 size-11 rounded-full bg-zinc-900/90 border border-zinc-700/80 text-zinc-200 hover:text-white hover:bg-zinc-800 hover:border-zinc-500 backdrop-blur-md shadow-xl flex items-center justify-center transition-all"
        >
          <ArrowUp className="size-4" />
        </button>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        mode={authMode}
        onSwitchMode={switchAuthMode}
      />

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
      />
    </div>
  );
}
