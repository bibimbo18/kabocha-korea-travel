import React from 'react';
import { Destination } from '../data/destinations';
import { NearbyPlace } from '../data/nearbyPlaces';
import { getNaverMapUrl } from '../utils/naverMaps';
import { mapCoordinates, mapLabelSides, spotCoverImage } from '../utils/travelHelpers';

export const NearbyPlaceCard: React.FC<{ spot: NearbyPlace; destination: Destination; index: number; onOpen: (spot: NearbyPlace) => void }> = ({ spot, destination, index, onOpen }) => <article className="nearby-place-card-wrap">
  <button className="nearby-place-card" type="button" onClick={() => onOpen(spot)}>
    <span className="nearby-place-thumb"><img src={spotCoverImage(spot, destination)} alt={`Ảnh minh họa ${spot.name}`} loading="lazy" onError={(event) => { if (event.currentTarget.src !== destination.imageUrl) event.currentTarget.src = destination.imageUrl; }}/><span className="nearby-place-number">{String(index + 1).padStart(2, '0')}</span><i>↗</i></span>
    <span className="nearby-place-card-copy"><h3>{spot.name} <span>{spot.nameKR || spot.koreanName}</span></h3><p>{spot.description}</p><span className="nearby-place-open">Xem giới thiệu ↗</span></span>
  </button>
  <a className="nearby-place-map-link" href={getNaverMapUrl(spot.nameKR || spot.koreanName, spot.addressKR || destination.koreanName)} target="_blank" rel="noreferrer">지도 보기 · Xem trên Naver Map ↗</a>
</article>;

export const MapLocation: React.FC<{place: Destination; active: boolean; onHover: () => void; onClick: () => void}> = ({place, active, onHover, onClick}) => {
  const coordinates = mapCoordinates[place.id];
  const left = coordinates.left;
  return <button
  className={`map-location label-${mapLabelSides[place.id] || 'right'}${active ? ' active' : ''}`}
  style={{ left, top: coordinates.top }}
  onClick={onClick}
  onMouseEnter={onHover}
  onFocus={onHover}
  title={place.name}
  aria-label={`Xem thông tin ${place.name}`}
  aria-pressed={active}
><span className="location-name">{place.name}</span></button>;
};
