import React from 'react';
import ReactDOM from 'react-dom';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../utils/googleTranslate', () => ({ applyGoogleLanguage: vi.fn() }));

import App from '../App';
import { applyGoogleLanguage } from '../utils/googleTranslate';
import { supportedLanguages, translate, translations } from '../i18n/translations';

let container: HTMLDivElement;

beforeEach(() => {
  window.localStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
});

afterEach(() => {
  act(() => { ReactDOM.unmountComponentAtNode(container); });
  container.remove();
  document.querySelectorAll('script[data-mandu-translate]').forEach((script) => script.remove());
  document.documentElement.lang = 'vi';
  window.localStorage.clear();
});

describe('language selection interaction', () => {
  it('switches the main pages across all five languages and restores the saved selection', () => {
    act(() => { ReactDOM.render(<App/>, container); });
    const select = container.querySelector<HTMLSelectElement>('select[aria-label="Chọn ngôn ngữ"]');
    expect(select).not.toBeNull();
    if (!select) throw new Error('Language selector is missing.');
    expect(Array.from(select.options)).toHaveLength(5);
    for (const language of supportedLanguages) {
      expect(select.options.namedItem(language.code)?.textContent || Array.from(select.options).find((option) => option.value === language.code)?.textContent).toContain(language.name);
      act(() => {
        select.value = language.code;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });

      expect(select.value).toBe(language.code);
      expect(document.documentElement.lang).toBe(language.code);
      expect(window.localStorage.getItem('kabocha-language')).toBe(language.code);
      expect(container.querySelector('.nav-links a')?.textContent).toBe(translate(language.code, 'nav.destinations'));
      expect(container.querySelector('.map-hero-heading h1')?.textContent).toBe(
        `${translate(language.code, 'home.titleFirst')}${translate(language.code, 'home.titleSecond')}`,
      );

      const dealsLink = container.querySelector<HTMLAnchorElement>('.nav-links a[href="/deals"]');
      if (!dealsLink) throw new Error('Travel Deals navigation link is missing.');
      act(() => { dealsLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
      expect(container.querySelector('#travel-deals-title')?.textContent).toBe(translate(language.code, 'deals.title'));
      expect(container.querySelector('.travel-deals-disclaimer')?.textContent).toBe(translate(language.code, 'deals.disclaimer'));

      const plannerLink = container.querySelector<HTMLAnchorElement>('.nav-links a[href="/planner"]');
      if (!plannerLink) throw new Error('Planner navigation link is missing.');
      act(() => { plannerLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
      expect(container.querySelector('.trip-planner-hero h1')?.textContent).toBe(translate(language.code, 'planner.title'));
      expect(container.querySelector('#planner-date-range-title')?.textContent).toBe(translate(language.code, 'planner.chooseDeparture'));

      const chatLauncher = container.querySelector<HTMLButtonElement>('.travel-chat-launcher');
      if (!chatLauncher) throw new Error('Chat launcher is missing.');
      act(() => { chatLauncher.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
      expect(container.querySelector('.travel-chat-header strong')?.textContent).toBe(translate(language.code, 'chat.title'));
      expect(container.querySelector('.travel-chat-message.assistant p')?.textContent).toBe(translate(language.code, 'chat.greeting'));
      act(() => { chatLauncher.dispatchEvent(new MouseEvent('click', { bubbles: true })); });

      window.history.pushState({}, '', '/unknown-language-test');
      act(() => { window.dispatchEvent(new PopStateEvent('popstate')); });
      expect(container.querySelector('.not-found-page h1')?.textContent).toBe(translate(language.code, 'notFound.title'));
      const homeLink = container.querySelector<HTMLAnchorElement>('.not-found-actions a[href="/"]');
      if (!homeLink) throw new Error('404 home link is missing.');
      act(() => { homeLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
      expect(window.location.pathname).toBe('/');
      expect(container.querySelector('.map-hero-heading')).not.toBeNull();
    }

    expect(applyGoogleLanguage).toHaveBeenLastCalledWith('my');
    act(() => { ReactDOM.unmountComponentAtNode(container); });
    act(() => { ReactDOM.render(<App/>, container); });
    expect(container.querySelector<HTMLSelectElement>('select[aria-label="ဘာသာစကားရွေးချယ်ရန်"]')?.value).toBe('my');
  });

  it('provides a non-empty internal translation for each key in every supported language', () => {
    const codes = supportedLanguages.map((language) => language.code);
    for (const [key, values] of Object.entries(translations)) {
      for (const code of codes) {
        expect(values[code], `${key} missing ${code}`).toBeTruthy();
        expect(values[code].trim(), `${key} blank in ${code}`).not.toBe('');
      }
    }
  });
});
