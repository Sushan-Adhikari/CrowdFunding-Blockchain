import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { ConnectWallet, Loader, Navbar, Sidebar } from './components';
import { useStateContext } from './context';
import CampaignDetails from './pages/CampaignDetails.jsx';
import CreateCampaign from './pages/CreateCampaign.jsx';
import Home from './pages/Home.jsx';
import How from './pages/How.jsx';
import Payments from './pages/Payments.jsx';
import Profile from './pages/Profile.jsx';
import Withdraw from './pages/Withdraw.jsx';

export default function App() {
  const { busy, note, setNote } = useStateContext(), { pathname } = useLocation();
  useEffect(() => { scrollTo(0, 0); }, [pathname]);
  return (
    <div className="relative sm:p-8 p-4 bg-page min-h-screen flex">
      <div className="sm:flex hidden mr-10 relative"><Sidebar /></div>
      <div className="flex-1 min-w-0 max-w-[1280px] mx-auto sm:pr-5 flex flex-col">
        <Navbar />
        <div role="status">{note && (
          <p className={`flex justify-between gap-4 mb-6 p-4 rounded-[10px] bg-card border-l-4 leading-[24px] ${note.ok ? 'border-leaf' : 'border-bad text-bad'}`}>{note.text}<button type="button" onClick={() => setNote(null)} className="underline text-soft self-start">Close</button></p>)}</div>
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/create-campaign" element={<CreateCampaign />} />
            <Route path="/campaign-details/:id" element={<CampaignDetails />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/withdraw" element={<Withdraw />} />
            <Route path="/how-it-works" element={<How />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <footer className="mt-[60px] pt-5 border-t border-line text-[14px] leading-[23px] text-muted">
          A Solidity contract on a real Ethereum virtual machine inside your browser. No real money, and no wallet needed. <a className="underline text-soft" href="https://github.com/Sushan-Adhikari/CrowdFunding-Blockchain">Code and team</a>. The design follows a <a className="underline text-soft" href="https://www.youtube.com/watch?v=BDCT6TYLYdI">tutorial by JavaScript Mastery</a>.
        </footer>
      </div>
      <ConnectWallet />
      {busy && <Loader />}
    </div>
  );
}
