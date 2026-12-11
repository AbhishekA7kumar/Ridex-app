interface RydexIconProps {
  size?: 'sm' | 'md' | 'lg';
}

export function RydexIcon({ size = 'md' }: RydexIconProps) {
  if (size === 'sm') {
    return (
      <span className="inline-flex flex-col items-center justify-center px-2.5 py-1 rounded-xl bg-yellow-400 border border-slate-900/15 shadow-xs select-none shrink-0">
        <span className="text-[13px] font-black tracking-tight leading-none text-slate-950 lowercase">
          rydex
        </span>
        <span className="mt-0.5 h-[2px] w-7 rounded-full bg-slate-950" />
      </span>
    );
  }

  if (size === 'lg') {
    return (
      <span className="inline-flex flex-col items-center justify-center px-4 py-2.5 rounded-2xl bg-yellow-400 border-2 border-slate-950/15 shadow-md select-none shrink-0">
        <span className="text-xl font-black tracking-tight leading-none text-slate-950 lowercase">
          rydex
        </span>
        <span className="mt-1 h-[3px] w-10 rounded-full bg-slate-950" />
      </span>
    );
  }

  return (
    <span className="inline-flex flex-col items-center justify-center px-3 py-1.5 rounded-xl bg-yellow-400 border border-slate-950/15 shadow-xs select-none shrink-0">
      <span className="text-sm font-black tracking-tight leading-none text-slate-950 lowercase">
        rydex
      </span>
      <span className="mt-0.5 h-[2.5px] w-8 rounded-full bg-slate-950" />
    </span>
  );
}
