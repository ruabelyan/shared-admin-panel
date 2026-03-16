import React, { forwardRef } from 'react';
import './Input.css';

export type InputSize = 'sm' | 'md' | 'lg';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  inputSize?: InputSize;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  hint,
  inputSize = 'md',
  icon,
  rightIcon,
  fullWidth = false,
  className = '',
  id,
  ...props
}, ref) => {
  const inputId = id || `input-${label?.toLowerCase().replace(/\s/g, '-')}`;

  return (
    <div className={`input-wrapper ${fullWidth ? 'input-wrapper--full' : ''} ${className}`}>
      {label && <label className="input-label" htmlFor={inputId}>{label}</label>}
      <div className={`input-field input-field--${inputSize} ${error ? 'input-field--error' : ''} ${icon ? 'input-field--has-icon' : ''}`}>
        {icon && <span className="input-icon input-icon--left">{icon}</span>}
        <input ref={ref} id={inputId} className="input-el" {...props} />
        {rightIcon && <span className="input-icon input-icon--right">{rightIcon}</span>}
      </div>
      {error && <span className="input-error">{error}</span>}
      {hint && !error && <span className="input-hint">{hint}</span>}
    </div>
  );
});

Input.displayName = 'Input';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({
  label,
  error,
  fullWidth = false,
  className = '',
  id,
  ...props
}, ref) => {
  const textareaId = id || `textarea-${label?.toLowerCase().replace(/\s/g, '-')}`;

  return (
    <div className={`input-wrapper ${fullWidth ? 'input-wrapper--full' : ''} ${className}`}>
      {label && <label className="input-label" htmlFor={textareaId}>{label}</label>}
      <textarea
        ref={ref}
        id={textareaId}
        className={`textarea-el ${error ? 'textarea-el--error' : ''}`}
        {...props}
      />
      {error && <span className="input-error">{error}</span>}
    </div>
  );
});

Textarea.displayName = 'Textarea';
