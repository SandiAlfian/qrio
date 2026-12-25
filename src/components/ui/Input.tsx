import { InputHTMLAttributes, ReactNode } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  helper?: ReactNode;
  error?: ReactNode;
};

export function Input({ label, helper, error, className = "", id, required, ...props }: Props) {
  const inputId = id || props.name;
  const helperId = inputId ? `${inputId}-helper` : undefined;
  const errorId = inputId ? `${inputId}-error` : undefined;
  const describedBy = [error ? errorId : null, helper ? helperId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="nb-label">
          {label} {required && <span className="text-red-700">*</span>}
        </label>
      )}
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        className={`nb-input ${className}`}
        {...props}
      />
      {error && <p id={errorId} className="nb-error" role="alert"><span aria-hidden>⚠</span>{error}</p>}
      {!error && helper && <p id={helperId} className="nb-helper">{helper}</p>}
    </div>
  );
}
