import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';

type NotFoundPageProps = {
  onGoHome?: () => void;
};

const hasSameSitePreviousPage = () => {
  if (window.history.length < 2 || !document.referrer) return false;
  try {
    return new URL(document.referrer).origin === window.location.origin;
  } catch {
    return false;
  }
};

const NotFoundPage: React.FC<NotFoundPageProps> = ({ onGoHome }) => {
  const canGoBack = hasSameSitePreviousPage();
  const { t } = useLanguage();

  return <section className="not-found-page" aria-labelledby="not-found-title">
    <div className="not-found-card">
      <div className="not-found-art" aria-hidden="true">
        <span className="not-found-stamp">{t('notFound.stamp')}</span>
        <strong>404</strong>
        <span className="not-found-compass">✳</span>
        <span className="not-found-route">{t('notFound.route')}</span>
      </div>
      <div className="not-found-copy">
        <p className="section-kicker">{t('notFound.kicker')}</p>
        <h1 id="not-found-title">{t('notFound.title')}</h1>
        <p>{t('notFound.message')}</p>
        <div className="not-found-actions">
          <a
            className="button-primary"
            href="/"
            onClick={(event) => {
              if (!onGoHome || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onGoHome();
            }}
          >
            {t('notFound.home')} <span>↗</span>
          </a>
          {canGoBack && <button type="button" className="not-found-back" onClick={() => window.history.back()}>← {t('notFound.back')}</button>}
        </div>
        <span className="not-found-code">404 · NOT FOUND</span>
      </div>
    </div>
  </section>;
};

export default NotFoundPage;
