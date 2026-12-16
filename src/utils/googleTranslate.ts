import { SiteLanguage } from '../types';

export const applyGoogleLanguage = (language: SiteLanguage, attempts = 0) => {
  const languageSelect = document.querySelector<HTMLSelectElement>('.goog-te-combo');
  if (languageSelect) {
    languageSelect.value = language;
    languageSelect.dispatchEvent(new Event('change'));
  } else if (attempts < 20) {
    window.setTimeout(() => applyGoogleLanguage(language, attempts + 1), 250);
  }
};
