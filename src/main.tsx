import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import './styles/global.css';

const installImageFallback = () => {
  document.addEventListener('error', (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    image.src = '/korea-travel-map.jpg';
  }, true);
};

installImageFallback();

ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root')
);