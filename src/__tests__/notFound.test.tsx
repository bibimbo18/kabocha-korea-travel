import React from 'react';
import ReactDOM from 'react-dom';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../utils/googleTranslate', () => ({ applyGoogleLanguage: vi.fn() }));

import App from '../App';
import { isSupportedTravelPath } from '../utils/pageRoutes';

let container: HTMLDivElement;

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
  container = document.createElement('div');
  document.body.appendChild(container);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
});

afterEach(() => {
  act(() => { ReactDOM.unmountComponentAtNode(container); });
  container.remove();
  document.querySelectorAll('script[data-mandu-translate]').forEach((script) => script.remove());
  window.history.replaceState({}, '', '/');
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('not found routing', () => {
  it('recognizes existing application routes and rejects unknown paths', () => {
    expect(isSupportedTravelPath('/')).toBe(true);
    expect(isSupportedTravelPath('/planner')).toBe(true);
    expect(isSupportedTravelPath('/deals')).toBe(true);
    expect(isSupportedTravelPath('/destination/1')).toBe(true);
    expect(isSupportedTravelPath('/destination/1/service/itinerary')).toBe(true);
    expect(isSupportedTravelPath('/deals/not-a-package')).toBe(false);
    expect(isSupportedTravelPath('/destination/999')).toBe(false);
    expect(isSupportedTravelPath('/destination/1/not-a-place')).toBe(false);
    expect(isSupportedTravelPath('/unknown/path')).toBe(false);
  });

  it('renders the 404 page on a direct unknown route and returns home from its link', () => {
    window.history.replaceState({}, '', '/this-page-does-not-exist');
    act(() => { ReactDOM.render(<App/>, container); });

    expect(container.querySelector('.not-found-page h1')?.textContent).toBe('Trang này không tồn tại.');
    const homeLink = container.querySelector<HTMLAnchorElement>('.not-found-actions a[href="/"]');
    expect(homeLink).not.toBeNull();
    if (!homeLink) throw new Error('Home link is missing from the not found page.');

    act(() => { homeLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });

    expect(window.location.pathname).toBe('/');
    expect(container.querySelector('.not-found-page')).toBeNull();
    expect(container.querySelector('.map-hero')).not.toBeNull();
  });
});
