import { describe, expect, it } from 'vitest';
import { getTravelReply } from '../utils/travelReply';
import travelGuides from '../data/travelGuides';
import { allNearbyPlaces } from '../utils/travelHelpers';

describe('getTravelReply', () => {
  it('asks which city when none is mentioned', () => {
    const reply = getTravelReply('Ăn gì ngon?', null);
    expect(reply.cityId).toBeNull();
    expect(reply.text).toMatch(/thành phố nào/);
  });

  it('answers food questions with the local dishes of the city', () => {
    const reply = getTravelReply('Seoul nên ăn món gì?', null);
    expect(reply.cityId).toBe(1);
    for (const dish of travelGuides[1].localFood) expect(reply.text).toContain(dish);
  });

  it('treats "ăn ở đâu" as food, not as lodging', () => {
    expect(getTravelReply('Busan ăn ở đâu?', null).text).toMatch(/Naver Map/);
  });

  it('answers lodging questions with the recommended area', () => {
    const reply = getTravelReply('Khách sạn ở Seoul', null);
    expect(reply.text).toContain(travelGuides[1].stayArea);
  });

  it('remembers the previous city for follow-up questions', () => {
    const first = getTravelReply('Busan có gì?', null);
    const follow = getTravelReply('Đi lại bằng gì?', first.cityId);
    expect(follow.cityId).toBe(first.cityId);
  });

  it('understands Korean city names', () => {
    expect(getTravelReply('서울 맛집', null).cityId).toBe(1);
  });

  it('recognizes Mongolian and Burmese city names and common travel topics', () => {
    expect(getTravelReply('Сөүлд ямар хоол идэх вэ?', null)).toMatchObject({ cityId: 1, kind: 'guide' });
    expect(getTravelReply('ဆိုးလ်မှာ ဘတ်ဂျက် ဘယ်လောက်လိုပါသလဲ။', null)).toMatchObject({ cityId: 1, kind: 'estimate' });
  });

  it('resolves English destination names that differ from the display label', () => {
    expect(getTravelReply('Nami Island', null).cityId).toBe(16);
  });

  it('admits when it does not understand the topic', () => {
    expect(getTravelReply('Seoul xyz', null).text).toMatch(/chưa hiểu/);
  });

  it('distinguishes budget estimates and unavailable real-time information', () => {
    expect(getTravelReply('Chi phí ở Seoul?', null)).toMatchObject({ kind: 'estimate', cityId: 1 });
    const weather = getTravelReply('Thời tiết Seoul hôm nay?', null);
    expect(weather.kind).toBe('unavailable');
    expect(weather.text).toMatch(/không có dữ liệu thời tiết.*thời gian thực/i);
  });

  it('answers attraction questions with existing destination data', () => {
    const reply = getTravelReply('Seoul đi đâu tham quan?', null);
    expect(reply.kind).toBe('guide');
    for (const spot of allNearbyPlaces(1).slice(0, 4)) expect(reply.text).toContain(spot.name);
  });
});
