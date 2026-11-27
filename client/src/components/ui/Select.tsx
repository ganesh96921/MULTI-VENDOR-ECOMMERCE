import { forwardRef } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, className, id, name, children, ...props },
  ref,
) {
  const selectId = id ?? name;
  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={selectId} className="field-label">
          {label}
        </label>
      ) : null}
      <select
        id={selectId}
        name={name}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={cn('field-control appearance-none pr-8', error && 'border-rose-400', className)}
        {...props}
      >
        {children}
      </select>
      {hint && !error ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
});
