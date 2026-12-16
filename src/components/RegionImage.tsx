import React, { useEffect, useRef, useState } from 'react';
import { Destination } from '../data/destinations';

export const regionPhotoSearch: Record<number, string> = {
  1: 'Seoul N Seoul Tower South Korea', 2: 'Busan Haeundae South Korea', 3: 'Jeju Island South Korea coast',
  4: 'Gyeongju Bulguksa South Korea', 5: 'Incheon Chinatown South Korea', 6: 'Gangneung Anmok Beach South Korea',
  7: 'Sokcho Seoraksan South Korea', 8: 'Jeonju Hanok Village South Korea', 9: 'Andong Hahoe Folk Village South Korea',
  10: 'Daegu South Korea city', 11: 'Yeosu South Korea coast', 12: 'Tongyeong South Korea harbor',
  13: 'Daejeon South Korea city', 14: 'Suwon Hwaseong Fortress South Korea', 15: 'Chuncheon South Korea lake',
  16: 'Nami Island South Korea', 17: 'Paju South Korea', 18: 'Pohang South Korea coast',
  19: 'Ulsan Taehwagang South Korea', 20: 'Suncheon Bay Wetland South Korea', 21: 'Mokpo South Korea harbor',
  22: 'Geoje Island South Korea', 23: 'Udo Island Jeju South Korea', 24: 'Seogwipo Jeju South Korea',
  25: 'Seongsan Ilchulbong Jeju South Korea', 26: 'Myeongdong Seoul South Korea', 27: 'Hongdae Seoul South Korea',
  28: 'Buyeo South Korea Baekje', 29: 'Boseong green tea fields South Korea',
};

type WikiPage = { imageinfo?: { thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value?: string }> }[] };
export type RegionPhotoInfo = { url: string; sourceUrl: string; credit: string; license: string };

export const regionPhotoRequests = new Map<number, Promise<RegionPhotoInfo | null>>();

export const getRegionPhoto = (place: Destination): Promise<RegionPhotoInfo | null> => {
  const cached = regionPhotoRequests.get(place.id);
  if (cached) return cached;
  const search = regionPhotoSearch[place.id] || `${place.name} South Korea`;
  const params = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: search, gsrnamespace: '6', gsrlimit: '8', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '1200', format: 'json', origin: '*' });
  const request = fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, { headers: { Accept: 'application/json' } })
    .then((response) => response.ok ? response.json() : null)
    .then((data) => {
      const pages = Object.values(data?.query?.pages || {}) as WikiPage[];
      const page = pages.find((item) => item.imageinfo?.[0]?.thumburl && /\.(jpe?g|png|webp)(\?|$)/i.test(item.imageinfo[0].thumburl));
      const image = page?.imageinfo?.[0];
      if (!image) return null;
      const metadata = image.extmetadata || {};
      const clean = (value: string | undefined) => (value || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
      const credit = clean(metadata.Artist?.value) || 'Wikimedia Commons';
      return { url: image.thumburl as string, sourceUrl: image.descriptionurl as string, credit, license: clean(metadata.LicenseShortName?.value) || 'Wikimedia Commons' };
    })
    .catch(() => null);
  regionPhotoRequests.set(place.id, request);
  return request;
};

export const useRegionPhoto = (place: Destination) => {
  const [photo, setPhoto] = useState<RegionPhotoInfo | null>(null);
  useEffect(() => {
    let current = true;
    getRegionPhoto(place).then((result) => { if (current) setPhoto(result); });
    return () => { current = false; };
  }, [place]);
  return photo;
};

export const RegionImage: React.FC<{ place: Destination; alt: string; className?: string; loading?: 'eager' | 'lazy' }> = ({ place, alt, className, loading = 'lazy' }) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const [photo, setPhoto] = useState<RegionPhotoInfo | null>(null);
  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    let current = true;
    const load = () => { getRegionPhoto(place).then((result) => { if (current) setPhoto(result); }); };
    if (!('IntersectionObserver' in window)) load();
    else {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) { load(); observer.disconnect(); }
      }, { rootMargin: '300px' });
      observer.observe(image);
      return () => { current = false; observer.disconnect(); };
    }
    return () => { current = false; };
  }, [place]);
  return <><img ref={imageRef} className={className} src={photo?.url || place.imageUrl} alt={alt} loading={loading} onError={() => setPhoto(null)}/>{photo && <a className="region-image-credit" href={photo.sourceUrl} target="_blank" rel="noreferrer" title={`Ảnh: ${photo.credit} · ${photo.license}`}>Ảnh: {photo.credit} · {photo.license}</a>}</>;
};

declare global {
  interface Window {
    google?: { translate?: { TranslateElement?: new (options: Record<string, unknown>, elementId: string) => unknown } };
    googleTranslateElementInit?: () => void;
  }
}
