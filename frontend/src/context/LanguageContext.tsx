"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Locale = "en" | "ta";

interface Translations {
  [key: string]: {
    en: string;
    ta: string;
  };
}

const translations: Translations = {
  dashboard: { en: "Dashboard", ta: "டாஷ்போர்டு" },
  employees: { en: "Employees", ta: "பணியாளர்கள்" },
  performance: { en: "Performance", ta: "செயல்திறன்" },
  tasks: { en: "Tasks", ta: "பணிகள்" },
  burnout: { en: "Burnout Risk", ta: "பணிச்சுமை அபாயம்" },
  salary: { en: "Salary Insights", ta: "சம்பள விவரங்கள்" },
  learning: { en: "Learning Path", ta: "கற்றல் வழி" },
  mentors: { en: "AI Mentors", ta: "AI வழிகாட்டிகள்" },
  logout: { en: "Logout", ta: "வெளியேறு" },
  welcome: { en: "Welcome back", ta: "மீண்டும் வருக" },
  reallocate: { en: "Reallocate Tasks", ta: "பணிகளை மாற்றியமைக்கவும்" },
  resume_analysis: { en: "Resume Analysis", ta: "மீண்டும் தொடங்கு பகுப்பாய்வு" },
  manage_team_subtitle: { en: "Manage your team, track attendance, and view workloads.", ta: "உங்கள் குழுவை நிர்வகிக்கவும், வருகையைக் கண்காணிக்கவும் மற்றும் பணிச்சுமைகளைப் பார்க்கவும்." },
  performance_metrics: { en: "Performance Metrics", ta: "செயல்திறன் அளவீடுகள்" },
  retention_risk: { en: "Retention Risk", ta: "தக்கவைப்பு அபாயம்" },
  promotion_chance: { en: "Promotion Chance", ta: "பதவி உயர்வு வாய்ப்பு" },
  stress_level: { en: "Stress Level", ta: "மனஅழுத்த நிலை" },
  market_alignment: { en: "Market Alignment", ta: "சந்தை சீரமைப்பு" },
  suggested_bonus: { en: "Suggested Bonus", ta: "பரிந்துரைக்கப்பட்ட ஊக்கத்தொகை" },
  learning_priority: { en: "Learning Priority", ta: "கற்றல் முன்னுரிமை" },
  compatibility: { en: "Compatibility", ta: "பொருத்தம்" },
};

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window !== "undefined") {
      const savedLocale = localStorage.getItem("locale") as Locale;
      return savedLocale || "en";
    }
    return "en";
  });

  // No longer need setLocale in useEffect for initial load
  useEffect(() => {
    // This effect is now empty or can be removed if not needed for other things
  }, []);

  const handleSetLocale = (newLocale: Locale) => {
    setLocale(newLocale);
    localStorage.setItem("locale", newLocale);
  };

  const t = (key: string) => {
    return translations[key]?.[locale] || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale: handleSetLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
