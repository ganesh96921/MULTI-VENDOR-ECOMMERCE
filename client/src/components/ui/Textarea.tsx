import { forwardRef } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, className, id, name, rows = 4, ...props },
  ref,
) {
  const textareaId = id ?? name;
  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={textareaId} className="field-label">
          {label}
        </label>
      ) : null}
      <textarea
        id={textareaId}
        name={name}
        ref={ref}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(
          'field-control resize-y',
          error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-100',
          className,
        )}
        {...props}
      />
      {hint && !error ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
});
