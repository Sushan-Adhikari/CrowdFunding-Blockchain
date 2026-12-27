const LOOK = 'w-full py-[15px] sm:px-[25px] px-[15px] border border-line bg-transparent text-ink text-[16px] placeholder:text-muted rounded-[10px]';

export default function FormField({ label, hint, area, half, ...rest }) {
  return (
    <label className={`flex flex-col ${half ? 'flex-1 basis-[260px]' : 'w-full'}`}>
      <span className="font-medium text-[15px] leading-[22px] text-soft mb-[10px]">{label}</span>
      {area ? <textarea rows={7} className={LOOK} {...rest} /> : <input className={LOOK} {...rest} />}
      {hint && <span className="mt-2 text-[14px] text-muted">{hint}</span>}
    </label>
  );
}
