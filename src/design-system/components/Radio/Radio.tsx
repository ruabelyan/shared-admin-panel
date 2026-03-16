import React from 'react';
import { motion } from 'framer-motion';
import './Radio.css';

interface RadioOption {
  value: string;
  label: string;
}

interface RadioGroupProps {
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  name: string;
  disabled?: boolean;
  className?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  options,
  value,
  onChange,
  name,
  disabled = false,
  className = '',
}) => {
  return (
    <div className={`radio-group ${className}`} role="radiogroup">
      {options.map(option => (
        <label key={option.value} className={`radio ${disabled ? 'radio--disabled' : ''}`}>
          <button
            type="button"
            role="radio"
            aria-checked={option.value === value}
            className={`radio__circle ${option.value === value ? 'radio__circle--checked' : ''}`}
            onClick={() => !disabled && onChange(option.value)}
            disabled={disabled}
          >
            <motion.span
              className="radio__dot"
              initial={false}
              animate={{
                scale: option.value === value ? 1 : 0,
                opacity: option.value === value ? 1 : 0,
              }}
              transition={{ duration: 0.15 }}
            />
          </button>
          <span className="radio__label">{option.label}</span>
        </label>
      ))}
    </div>
  );
};
