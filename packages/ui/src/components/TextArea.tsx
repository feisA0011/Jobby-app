import React from "react";
import { clsx } from "clsx";

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function TextArea({ label, error, hint, className, id, ...props }: TextAreaProps) {
  const fieldId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={fieldId} className="text-sm font-medium text-gray-700">
          {label}
          {props.required && <span className="ml-1 text-red-500" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        id={fieldId}
        {...props}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        className={clsx(
          "block w-full rounded-lg border px-3 py-2.5 text-sm text-gray-900",
          "placeholder:text-gray-400",
          "focus:outline-none focus:ring-2 focus:ring-offset-0",
          "disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500",
          "resize-y min-h-[100px]",
          error
            ? "border-red-300 focus:border-red-400 focus:ring-red-400"
            : "border-gray-300 focus:border-indigo-400 focus:ring-indigo-400",
          className
        )}
      />
      {hint && !error && (
        <p id={`${fieldId}-hint`} className="text-xs text-gray-500">{hint}</p>
      )}
      {error && (
        <p id={`${fieldId}-error`} className="text-xs text-red-600" role="alert">{error}</p>
      )}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className, id, ...props }: InputProps) {
  const fieldId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={fieldId} className="text-sm font-medium text-gray-700">
          {label}
          {props.required && <span className="ml-1 text-red-500" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        id={fieldId}
        {...props}
        aria-invalid={error ? "true" : undefined}
        className={clsx(
          "block w-full rounded-lg border px-3 py-2.5 text-sm text-gray-900",
          "placeholder:text-gray-400",
          "focus:outline-none focus:ring-2 focus:ring-offset-0",
          "disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500",
          error
            ? "border-red-300 focus:border-red-400 focus:ring-red-400"
            : "border-gray-300 focus:border-indigo-400 focus:ring-indigo-400",
          className
        )}
      />
      {hint && !error && (
        <p id={`${fieldId}-hint`} className="text-xs text-gray-500">{hint}</p>
      )}
      {error && (
        <p id={`${fieldId}-error`} className="text-xs text-red-600" role="alert">{error}</p>
      )}
    </div>
  );
}
