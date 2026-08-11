import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  fullWidth?: boolean;
  maxLength?: number;
  showCount?: boolean;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  hint,
  fullWidth = true,
  id,
  value,
  maxLength,
  showCount = false,
  className = '',
  ...props
}) => {
  const textareaId = id ?? `textarea-${Math.random().toString(36).slice(2)}`;
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className={`input-group ${fullWidth ? 'input-full' : ''} ${className}`}>
      {label && (
        <label htmlFor={textareaId} className="input-label">
          {label}
          {props.required && <span className="input-required" aria-hidden="true"> *</span>}
        </label>
      )}
      <div className={`input-wrapper ${error ? 'input-error' : ''}`}>
        <textarea
          id={textareaId}
          className="input-field textarea-field"
          value={value}
          maxLength={maxLength}
          aria-invalid={!!error}
          {...props}
        />
      </div>
      <div className="input-meta">
        {error && <span className="input-error-msg" role="alert">{error}</span>}
        {hint && !error && <span className="input-hint">{hint}</span>}
        {showCount && maxLength && (
          <span className="input-count" aria-live="polite">
            {currentLength}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
};
