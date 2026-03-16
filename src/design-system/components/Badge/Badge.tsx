import React from 'react';
import './Badge.css';

export type BadgeVariant = 'default' | 'primary' | 'success' | 'danger' | 'warning';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  children,
  dot = false,
  className = '',
}) => {
  return (
    <span className={`badge badge--${variant} ${className}`}>
      {dot && <span className="badge__dot" />}
      {children}
    </span>
  );
};

// Tag component
export type TagVariant = 'default' | 'primary' | 'success' | 'danger' | 'warning';

interface TagProps {
  variant?: TagVariant;
  children: React.ReactNode;
  onRemove?: () => void;
  className?: string;
}

export const Tag: React.FC<TagProps> = ({
  variant = 'default',
  children,
  onRemove,
  className = '',
}) => {
  return (
    <span className={`tag tag--${variant} ${className}`}>
      {children}
      {onRemove && (
        <button type="button" className="tag__remove" onClick={onRemove}>
          &times;
        </button>
      )}
    </span>
  );
};
