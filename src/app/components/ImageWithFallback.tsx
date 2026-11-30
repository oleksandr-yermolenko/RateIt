import { useEffect, useState } from "react";
import { useLanguage } from "../context/LanguageContext";

const ERROR_IMG_SRC =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==';

export function normalizeImageUrl(src?: string): string | undefined {
  if (!src) return src;
  return src.trim().replace(/^(https?:)\s+\/\//i, "$1//");
}

export function ImageWithFallback(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const { src, alt, style, className, loading = "lazy", ...rest } = props;
  const { t } = useLanguage();
  const normalizedSrc = normalizeImageUrl(src);
  const [didError, setDidError] = useState(false);

  useEffect(() => {
    setDidError(false);
  }, [normalizedSrc]);

  const handleError = () => {
    setDidError(true);
  };

  return didError || !normalizedSrc ? (
    <div
      className={`inline-block bg-zinc-900 text-center align-middle ${className ?? ""}`}
      style={style}
    >
      <div className="flex items-center justify-center w-full h-full">
        <img
          src={ERROR_IMG_SRC}
          alt={t("common.imageError")}
          className="size-12 opacity-40 invert"
          data-original-url={normalizedSrc}
        />
      </div>
    </div>
  ) : (
    <img
      src={normalizedSrc}
      alt={alt}
      loading={loading}
      className={className}
      style={style}
      {...rest}
      onError={handleError}
    />
  );
}
