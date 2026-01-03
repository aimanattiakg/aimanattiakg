import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = {
  // Campaigns (NOT Auctions)
  getCampaigns: (status) => 
    axios.get(`${API}/campaigns`, { params: status ? { status } : {} }),
  
  getCampaign: (id) => 
    axios.get(`${API}/campaigns/${id}`),
  
  createCampaign: (data) => 
    axios.post(`${API}/campaigns`, data),
  
  getCampaignParticipations: (id) => 
    axios.get(`${API}/campaigns/${id}/participations`),
  
  selectBonusWinner: (id) => 
    axios.post(`${API}/campaigns/${id}/select-bonus-winner`),
  
  cancelCampaign: (id) => 
    axios.post(`${API}/campaigns/${id}/cancel`),
  
  getMyCampaigns: () => 
    axios.get(`${API}/campaigns/my/created`),
  
  // Participations (NOT Tickets)
  purchaseParticipation: (campaignId, quantity) => 
    axios.post(`${API}/participations/purchase`, { campaign_id: campaignId, quantity }),
  
  getMyParticipations: () => 
    axios.get(`${API}/participations/my`),
  
  // Balance
  topupBalance: (amount) => 
    axios.post(`${API}/balance/topup`, { amount }),
  
  withdrawEarnings: (amount) => 
    axios.post(`${API}/balance/withdraw`, { amount }),
  
  // Platform Info
  getPlatformInfo: () => 
    axios.get(`${API}/platform/info`),
};
