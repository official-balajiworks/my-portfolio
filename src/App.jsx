import { useCallback, useState } from 'react';
import TextMaskPortal from './components/TextMaskPortal';
import PortfolioHome from './components/PortfolioHome';
import MagneticCursor from './components/MagneticCursor';

export default function App() {
  const [isEntered, setIsEntered] = useState(false);
  const [homeRevealed, setHomeRevealed] = useState(false);

  const handleWhiteFillComplete = useCallback(() => {
    setIsEntered(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setHomeRevealed(true);
      });
    });
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setHomeRevealed(false);
    setIsEntered(false);
  }, []);

  return (
    <div className={`app-root ${isEntered ? 'app-root--entered' : 'app-root--portal'}`}>
      <MagneticCursor />

      <PortfolioHome
        visible={homeRevealed}
        onReplayIntro={handleReplayIntro}
      />

      <TextMaskPortal
        isEntered={isEntered}
        onWhiteFillComplete={handleWhiteFillComplete}
      />
    </div>
  );
}
