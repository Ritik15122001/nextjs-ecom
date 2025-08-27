"use client";
import React, { createContext, useContext, useState } from "react";
import en from "../locales/en.json";
import hi from "../locales/hi.json";

type Language = "en" | "hi";

const translations = { en, hi };

const LanguageContext = createContext<{
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}>({
    language: "en",
    setLanguage: () => { },
    t: (key: string) => key
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
    const [language, setLanguage] = useState<Language>("en");

    const t = (key: string) => {
        return translations[language][key as keyof typeof en] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
