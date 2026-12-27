import loader from '../assets/loader.svg';

export default function Loader() {
  return (
    <div role="status" className="fixed inset-0 z-20 bg-[rgba(0,0,0,0.7)] flex items-center justify-center flex-col">
      <img src={loader} alt="" className="w-[100px] h-[100px] object-contain" />
      <p className="mt-[20px] font-bold text-[20px] text-white text-center">Transaction is in progress<br />Please wait</p>
    </div>
  );
}
