import { DisplayCampaigns } from '../components';
import { useStateContext } from '../context';

export default function Profile() {
  const { view, me } = useStateContext();
  return <DisplayCampaigns title="My campaigns" campaigns={view?.campaigns.filter((c) => c.creator === me)} none={me === null ? 'Connect a wallet to see your campaigns.' : 'You have not created any campaigns yet.'} />;
}
