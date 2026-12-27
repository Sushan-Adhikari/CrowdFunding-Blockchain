export default function CountBox({ title, value }) {
  return (
    <div className="flex flex-col items-center flex-1 min-w-[96px] md:w-[150px]">
      <p className="font-bold text-[26px] md:text-[30px] p-3 bg-card rounded-t-[10px] w-full text-center truncate">{value}</p>
      <p className="text-[15px] text-muted bg-box px-3 py-2 w-full rounded-b-[10px] text-center">{title}</p>
    </div>
  );
}
