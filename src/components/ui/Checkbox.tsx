import React from 'react';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: React.ReactNode;
  description?: string;
  error?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  description,
  error,
  id,
  className = '',
  ...props
}) => {
  const checkId = id ?? `checkbox-${Math.random().toString(36).slice(2)}`;
  return (
    <div className={`checkbox-group ${className}`}>
      <div className="checkbox-wrapper">
        <input
          type="checkbox"
          id={checkId}
          className="checkbox-input"
          aria-invalid={!!error}
          {...props}
        />
        <label htmlFor={checkId} className="checkbox-label">
          <span className="checkbox-box" aria-hidden="true" />
          <span className="checkbox-text">
            {label}
            {description && <span className="checkbox-desc">{description}</span>}
          </span>
        </label>
      </div>
      {error && <span className="input-error-msg" role="alert">{error}</span>}
    </div>
  );
};
