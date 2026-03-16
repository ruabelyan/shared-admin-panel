import React from 'react';
import { motion } from 'framer-motion';
import './Switch.css';

export type SwitchSize = 'sm' | 'md' | 'lg';
export type SwitchColor = 'green' | 'red' | 'gray';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  size?: SwitchSize;
  color?: SwitchColor;
  disabled?: boolean;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  size = 'md',
  color = 'green',
  disabled = false,
  className = '',
}) => {
  return (
    <label className={`switch switch--${size} ${disabled ? 'switch--disabled' : ''} ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`switch__track switch__track--${color} ${checked ? 'switch__track--on' : ''}`}
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
      >
        <motion.span
          className="switch__thumb"
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
      {label && <span className="switch__label">{label}</span>}
    </label>
  );
};
