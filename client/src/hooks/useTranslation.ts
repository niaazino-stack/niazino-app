import { useLanguage } from "@/contexts/LanguageContext";
import { getTranslation, translations } from "@/lib/i18n";

export function useTranslation() {
  const { language } = useLanguage();

  const t = (key: keyof typeof translations.en): string => {
    return getTranslation(language, key);
  };

  return { t, language };
}
