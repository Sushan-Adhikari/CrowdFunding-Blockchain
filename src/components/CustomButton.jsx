const COLOURS = { green: 'bg-green text-[#06210f]', violet: 'bg-violet text-white', plain: 'bg-raised text-ink' };

export default function CustomButton({ type = 'button', title, onClick, colour = 'violet', styles = '', disabled }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`font-semibold text-[16px] leading-[26px] min-h-[52px] px-4 rounded-[10px] ${COLOURS[colour]} ${styles}`}>
      {title}
    </button>
  );
}
