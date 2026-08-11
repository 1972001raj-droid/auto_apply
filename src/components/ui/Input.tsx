import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  leadingIcon,
  trailingIcon,
  fullWidth = true,
  id,
  className = '',
  ...props
}) => {
  const inputId = id ?? `input-${Math.random().toString(36).slice(2)}`;
  return (
    <div className={`input-group ${fullWidth ? 'input-full' : ''} ${className}`}>
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
          {props.required && <span className="input-required" aria-hidden="true"> *</span>}
        </label>
      )}
      <div className={`input-wrapper ${error ? 'input-error' : ''}`}>
        {leadingIcon && (
          <span className="input-icon input-icon-lead" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          className="input-field"
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...props}
        />
        {trailingIcon && (
          <span className="input-icon input-icon-trail" aria-hidden="true">
            {trailingIcon}
          </span>
        )}
      </div>
      {error && (
        <span id={`${inputId}-error`} className="input-error-msg" role="alert">
          {error}
        </span>
      )}
      {hint && !error && (
        <span id={`${inputId}-hint`} className="input-hint">
          {hint}
        </span>
      )}
    </div>
  );
};
