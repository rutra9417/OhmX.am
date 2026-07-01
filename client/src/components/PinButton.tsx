import type { MouseEvent } from 'react';
type PinButtonProps = {
  active: boolean;
  onClick: () => void;
  title?: string;
  className?: string;
  size?: 'sm' | 'md';
};

export function PinButton({ active, onClick, title, className = '', size = 'sm' }: PinButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onClick();
  };

  return (
    <button
      type="button"
      className={`pin-icon-btn ${size === 'md' ? 'pin-icon-btn--md' : ''} ${active ? 'active' : ''} ${className}`.trim()}
      onClick={handleClick}
      aria-pressed={active}
      title={title}
    >
      <svg className="pin-icon-btn__svg h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M9 3h6l-1 7 4 3v2H6v-2l4-3-1-7Z" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 15v6" strokeLinecap="round" />
      </svg>
    </button>
  );
}
