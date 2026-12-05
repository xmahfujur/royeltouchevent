import { useState } from 'react';
import { Crown } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function SafeImage({ src, alt, className = '', eager = false }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#064E3B] text-[#FFFFF0] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Crown className="w-8 h-8 text-[#D4AF37] mb-2" />
        <span className="text-sm font-medium text-[#FFFFF0]/90 max-w-[200px] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
