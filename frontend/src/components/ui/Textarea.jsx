const Textarea = ({
  label,
  error,
  id,
  showCounter = false,
  maxLength = 300,
  className = '',
  ...props
}) => {
  const textareaId = id || props.name;
  const value = props.value ?? '';

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-sm font-medium text-text">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        maxLength={maxLength}
        className={`
          w-full px-4 py-2.5 rounded-xl border bg-white text-text text-sm
          placeholder:text-text-secondary transition-colors duration-200 resize-none
          focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
          ${error ? 'border-danger' : 'border-border'}
          ${className}
        `}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${textareaId}-error` : undefined}
        {...props}
      />
      <div className="flex justify-between items-center min-h-[1rem]">
        {error ? (
          <p id={`${textareaId}-error`} className="text-xs text-danger" role="alert">
            {error}
          </p>
        ) : (
          <span />
        )}
        {showCounter && (
          <span
            className={`text-xs tabular-nums ${
              String(value).length > maxLength * 0.9 ? 'text-warning' : 'text-text-secondary'
            }`}
            aria-live="polite"
          >
            {String(value).length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
};

export default Textarea;
