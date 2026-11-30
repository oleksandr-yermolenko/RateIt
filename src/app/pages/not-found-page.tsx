import { Link } from "react-router";
import { Home } from "lucide-react";
import { Button } from "../components/ui/button";
import { useLanguage } from "../context/LanguageContext";

export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
      <p className="text-7xl lg:text-8xl font-extralight text-zinc-700 tracking-tight">
        404
      </p>
      <div className="space-y-2">
        <h1 className="text-3xl font-light text-white tracking-tight">
          {t("notFound.title")}
        </h1>
        <p className="text-zinc-400 font-light max-w-md">
          {t("notFound.subtitle")}
        </p>
      </div>
      <Button
        asChild
        className="bg-white text-black hover:bg-zinc-200 font-light h-11 px-6 rounded-lg"
      >
        <Link to="/">
          <Home className="size-4 mr-2" />
          {t("common.goHome")}
        </Link>
      </Button>
    </div>
  );
}
