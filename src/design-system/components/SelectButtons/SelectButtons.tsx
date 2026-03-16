import React from 'react';
import { motion } from 'framer-motion';
import './SelectButtons.css';

export type SelectButtonsSize = 'sm' | 'md' | 'lg';

interface SelectButtonsOption {
  value: string;
  label: string;
}

interface SelectButtonsProps {
  options: SelectButtonsOption[];
  value: string;
  onChange: (value: string) => void;
  size?: SelectButtonsSize;
  className?: string;
}

export const SelectButtons: React.FC<SelectButtonsProps> = ({
  options,
  value,
  onChange,
  size = 'md',
  className = '',
}) => {
  return (
    <div className={`select-buttons select-buttons--${size} ${className}`}>
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          className={`select-buttons__item ${option.value === value ? 'select-buttons__item--active' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.value === value && (
            <motion.span
              className="select-buttons__bg"
              layoutId="selectButtonsBg"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span className="select-buttons__label">{option.label}</span>
        </button>
      ))}
    </div>
  );
};
