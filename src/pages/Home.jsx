import { DisplayCampaigns } from '../components';
import { useStateContext } from '../context';

export default function Home() {
  const { view } = useStateContext();
  return <DisplayCampaigns title="All campaigns" campaigns={view?.campaigns} none="There are no campaigns yet." />;
}
