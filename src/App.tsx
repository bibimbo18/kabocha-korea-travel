import React from 'react';
import HomePage from './pages/HomePage';
import TravelChatWidget from './components/TravelChatWidget';
import { LanguageProvider } from './i18n/LanguageContext';

const App: React.FC = () => <LanguageProvider>
  <HomePage />
  <TravelChatWidget />
</LanguageProvider>;

export default App;
