import React, { createContext, useContext, useMemo, useState } from 'react';
import { SiteLanguage } from '../types';
import { readSiteLanguage } from '../utils/storage';
import { TranslationKey, translate } from './translations';

type LanguageContextValue = {
  language: SiteLanguage;
  setLanguage: React.Dispatch<React.SetStateAction<SiteLanguage>>;
  t: (key: TranslationKey) => string;
};

const defaultValue: LanguageContextValue = {
  language: 'vi',
  setLanguage: () => undefined,
  t: (key) => translate('vi', key),
};

const LanguageContext = createContext<LanguageContextValue>(defaultValue);

export const LanguageProvider: React.FC = ({ children }) => {
  const [language, setLanguage] = useState<SiteLanguage>(readSiteLanguage);
  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    t: (key) => translate(language, key),
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
