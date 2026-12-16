import React, { useState } from 'react';
import { destinations } from '../data/destinations';

const TravelPlanner: React.FC = () => {
  const [selected, setSelected] = useState<number[]>([]);
  const toggle = (id: number) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return <section className="travel-planner" aria-labelledby="planner-title">
    <h2 id="planner-title">Lịch trình của bạn</h2>
    <p>Chọn những điểm đến bạn muốn ghé thăm.</p>
    <div className="destination-list">{destinations.map((place) => <label key={place.id}>
      <input type="checkbox" checked={selected.includes(place.id)} onChange={() => toggle(place.id)} /> {place.emoji} {place.name}
    </label>)}</div>
    <div className="itinerary"><h3>Điểm đến đã lưu <span>({selected.length})</span></h3>
      {selected.length ? <ol>{destinations.filter((place) => selected.includes(place.id)).map((place) => <li key={place.id}>{place.name} <span>{place.days}</span></li>)}</ol> : <p>Chưa có điểm đến nào. Hãy chọn một nơi bạn thích!</p>}
    </div>
  </section>;
};

export default TravelPlanner;
