import { useState } from 'react';
import { CategoryPlaceholder } from './CategoryPlaceholder';

export function ManagedImage({
  src,
  alt,
  className,
  placeholderTitle,
  placeholderSubtitle,
  variant = 'category',
}: {
  src?: string;
  alt?: string;
  className?: string;
  placeholderTitle: string;
  placeholderSubtitle?: string;
  variant?: 'category' | 'product';
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <CategoryPlaceholder title={placeholderTitle} subtitle={placeholderSubtitle} variant={variant} />;
  }

  return <img src={src} alt={alt || ''} className={className} onError={() => setFailed(true)} loading="lazy" />;
}
