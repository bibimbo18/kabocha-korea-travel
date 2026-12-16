import React from 'react';
import { useImageFallback } from '../utils/imageFallback';

interface DestinationCardProps {
  name: string;
  description: string;
  imageUrl: string;
  link?: string;
}

const DestinationCard: React.FC<DestinationCardProps> = ({ name, description, imageUrl, link = '#destinations' }) => <article className="destination-card">
  <div className="card-photo"><img src={imageUrl} alt={`${name}, Hàn Quốc`} loading="lazy" onError={useImageFallback()} /></div>
  <div className="card-content"><h3>{name}</h3><p>{description}</p><a href={link}>Khám phá <span aria-hidden="true">↗</span></a></div>
</article>;

export default DestinationCard;
