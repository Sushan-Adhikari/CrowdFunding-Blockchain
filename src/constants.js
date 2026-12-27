import createCampaign from './assets/create-campaign.svg';
import dashboard from './assets/dashboard.svg';
import how from './assets/how.svg';
import logout from './assets/logout.svg';
import payment from './assets/payment.svg';
import profile from './assets/profile.svg';
import withdraw from './assets/withdraw.svg';

// Payments, withdraw and log out were drawn in 2023 but did nothing. Now they do.
export const navlinks = [
  { name: 'All campaigns', icon: dashboard, link: '/' },
  { name: 'Start a campaign', icon: createCampaign, link: '/create-campaign' },
  { name: 'Payments', icon: payment, link: '/payments' },
  { name: 'Withdraw', icon: withdraw, link: '/withdraw' },
  { name: 'My campaigns', icon: profile, link: '/profile' },
  { name: 'How it works', icon: how, link: '/how-it-works' },
];
export const leave = { name: 'Disconnect the wallet', icon: logout };
