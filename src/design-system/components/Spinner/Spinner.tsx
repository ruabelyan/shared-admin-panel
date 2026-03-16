import React from 'react';
import './Spinner.css';

interface SpinnerProps {
  size?: number;
  color?: string;
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 20,
  color,
  className = '',
}) => {
  return (
    <span
      className={`spinner ${className}`}
      style={{
        width: size,
        height: size,
        borderColor: color || undefined,
      }}
    />
  );
};
