import { Info, Star, Users, TrendingUp } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto space-y-16">
      {/* Hero */}
      <div className="text-center space-y-6">
        <div className="inline-flex items-center justify-center">
          <div className="relative">
            <Info className="size-12 text-white opacity-60" />
          </div>
        </div>
        <h1 className="text-4xl lg:text-6xl font-extralight text-white tracking-tight">
          {t("nav.about")}
        </h1>
      </div>

      {/* Main Content */}
      <div className="bg-zinc-900/30 rounded-2xl p-8 lg:p-12 border border-zinc-800/30">
        <div className="space-y-6 text-zinc-400 font-light text-lg leading-relaxed">
          <p>
            <span className="text-white font-normal">RateIt</span> {t("about.p1")}
          </p>
          <p>{t("about.p2")}</p>
          <p>{t("about.p3")}</p>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-900/20 rounded-xl p-8 border border-zinc-800/30 text-center space-y-4">
          <div className="inline-flex items-center justify-center">
            <Star className="size-10 text-white opacity-60" />
          </div>
          <h3 className="text-xl font-light text-white">{t("about.feature1Title")}</h3>
          <p className="text-zinc-500 font-light leading-relaxed">
            {t("about.feature1Desc")}
          </p>
        </div>

        <div className="bg-zinc-900/20 rounded-xl p-8 border border-zinc-800/30 text-center space-y-4">
          <div className="inline-flex items-center justify-center">
            <Users className="size-10 text-white opacity-60" />
          </div>
          <h3 className="text-xl font-light text-white">{t("about.feature2Title")}</h3>
          <p className="text-zinc-500 font-light leading-relaxed">
            {t("about.feature2Desc")}
          </p>
        </div>

        <div className="bg-zinc-900/20 rounded-xl p-8 border border-zinc-800/30 text-center space-y-4">
          <div className="inline-flex items-center justify-center">
            <TrendingUp className="size-10 text-white opacity-60" />
          </div>
          <h3 className="text-xl font-light text-white">{t("about.feature3Title")}</h3>
          <p className="text-zinc-500 font-light leading-relaxed">
            {t("about.feature3Desc")}
          </p>
        </div>
      </div>
    </div>
  );
}
