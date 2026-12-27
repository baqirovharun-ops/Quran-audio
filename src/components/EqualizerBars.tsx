interface EqualizerBarsProps {
  className?: string;
}

export function EqualizerBars({ className = '' }: EqualizerBarsProps) {
  return (
    <span
      className={`inline-flex items-end gap-[2px] h-3.5 w-3.5 ${className}`}
      aria-hidden="true"
    >
      <span
        className="eq-bar w-[2.5px] h-full rounded-full bg-[#E5C158]"
        style={{ animationDelay: '0ms' }}
      />
      <span
        className="eq-bar w-[2.5px] h-full rounded-full bg-[#E5C158]"
        style={{ animationDelay: '220ms' }}
      />
      <span
        className="eq-bar w-[2.5px] h-full rounded-full bg-[#E5C158]"
        style={{ animationDelay: '440ms' }}
      />
    </span>
  );
}
