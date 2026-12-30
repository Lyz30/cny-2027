import React, { useEffect, useState } from 'react';
import CreatorStudio from './components/CreatorStudio';
import GreetingExperience from './components/GreetingExperience';
import { encodeGreetingConfig, parseLocationRoute } from './utils/codec';

export default function App() {
  const [route, setRoute] = useState(() => parseLocationRoute());

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseLocationRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openStudio = () => {
    window.location.hash = 'studio';
  };

  const previewConfigFullscreen = (cfg) => {
    window.location.hash = `g=${encodeGreetingConfig(cfg)}`;
  };

  if (route.mode === 'studio') {
    return (
      <CreatorStudio
        initialTab={route.tab || 'editor'}
        onBackToPreview={previewConfigFullscreen}
      />
    );
  }

  return <GreetingExperience config={route.config} onOpenStudio={openStudio} />;
}
