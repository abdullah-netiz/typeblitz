import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSenseProps {
  className?: string;
}

const ADSENSE_CLIENT = 'ca-pub-9797376354139382';
const ADSENSE_SLOT = '9920319019';

export default function AdSense({ className = '' }: AdSenseProps) {
  const adRef = useRef<HTMLModElement>(null);

  const pushedRef = useRef(false);

  useEffect(() => {
    if (!adRef.current || pushedRef.current) return;
    pushedRef.current = true;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error('Unable to initialize AdSense ad', error);
    }
  }, []);

  return (
    <div className={`adsense-container ${className}`.trim()} aria-label="Advertisement">
      <span className="ad-label">Advertisement</span>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', minHeight: '100px' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={ADSENSE_SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
