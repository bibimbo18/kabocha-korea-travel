import React from 'react';
import ReactDOM from 'react-dom';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../utils/googleTranslate', () => ({ applyGoogleLanguage: vi.fn() }));

import App from '../App';
import { applyGoogleLanguage } from '../utils/googleTranslate';

let container: HTMLDivElement;

beforeEach(() => {
  window.localStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  act(() => { ReactDOM.unmountComponentAtNode(container); });
  container.remove();
  document.querySelectorAll('script[data-mandu-translate]').forEach((script) => script.remove());
  document.documentElement.lang = 'vi';
  window.localStorage.clear();
});

describe('language selection interaction', () => {
  it('updates the page language, persists the choice, and requests translation', () => {
    act(() => { ReactDOM.render(<App/>, container); });
    const select = container.querySelector<HTMLSelectElement>('select[aria-label="Chọn ngôn ngữ"]');
    expect(select).not.toBeNull();
    if (!select) throw new Error('Language selector is missing.');

    act(() => {
      select.value = 'ko';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(select.value).toBe('ko');
    expect(document.documentElement.lang).toBe('ko');
    expect(window.localStorage.getItem('kabocha-language')).toBe('ko');
    expect(applyGoogleLanguage).toHaveBeenLastCalledWith('ko');
  });
});
