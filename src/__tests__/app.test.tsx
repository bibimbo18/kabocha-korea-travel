import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App';

afterEach(() => {
  window.history.replaceState({}, '', '/');
});

describe('App smoke test', () => {
  it('renders the landing page with exactly one <h1> and the chat launcher', () => {
    const html = renderToString(<App />);
    expect((html.match(/<h1[\s>]/g) || []).length).toBe(1);
    expect(html).toContain('KABOCHA');
    expect(html).toContain('travel-chat-launcher');
  });

  it('renders one budget recommendation section on a directly loaded city route', () => {
    window.history.replaceState({}, '', '/destination/1');
    const html = renderToString(<App />);

    expect((html.match(/class="budget-recommendations"/g) || [])).toHaveLength(1);
  });

  it('shows practical destination facts and existing attraction links', () => {
    window.history.replaceState({}, '', '/destination/1');
    const html = renderToString(<App />);

    expect(html).toContain('destination-facts');
    expect(html).toContain('THỜI LƯỢNG GỢI Ý');
    expect(html).toContain('Myeongdong');
    expect(html).toContain('Naver Maps');
    expect(html).toContain('Tàu điện ngầm và xe buýt');
  });

  it('renders itinerary dates and budget tracking on a direct planner URL', () => {
    window.history.replaceState({}, '', '/planner');
    const html = renderToString(<App />);

    expect(html).toContain('planner-start-date');
    expect(html).toContain('planner-end-date');
    expect(html).toContain('budget-tracker-title');
    expect(html).toContain('Thực chi');
    expect(html).toContain('planner-add-destination');
  });

  it('keeps global navigation links pointed at home sections on nested routes', () => {
    window.history.replaceState({}, '', '/destination/1/service/hotels');
    const html = renderToString(<App />);

    expect(html).toContain('href="/#map"');
    expect(html).toContain('href="/#experiences"');
    expect(html).toContain('href="/#culture"');
  });

  it('uses native language names and exposes the mobile menu state', () => {
    const html = renderToString(<App />);

    expect(html).toMatch(/<option[^>]*value="vi"[^>]*>🇻🇳 Tiếng Việt<\/option>/);
    expect(html).toMatch(/<option[^>]*value="en"[^>]*>🇬🇧 English<\/option>/);
    expect(html).toMatch(/<option[^>]*value="ko"[^>]*>🇰🇷 한국어<\/option>/);
    expect(html).toMatch(/<option[^>]*value="my"[^>]*>🇲🇲 မြန်မာဘာသာ<\/option>/);
    expect(html).toMatch(/<option[^>]*value="mn"[^>]*>🇲🇳 Монгол хэл<\/option>/);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="primary-navigation"');
  });

  it('renders featured destinations from the existing destination data', () => {
    const html = renderToString(<App />);

    expect((html.match(/class="featured-destination-card"/g) || [])).toHaveLength(3);
    expect(html).toContain('featured-destinations-title');
    expect(html).toContain('Seoul');
    expect(html).toContain('Busan');
    expect(html).toContain('Jeju');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('href="/#featured-destinations"');
    expect(html).toContain('translate="no">서울</span>');
    expect(html).toContain('EAST SEA');
  });
});
