import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = {
  // Auctions
  getAuctions: (status) => 
    axios.get(`${API}/auctions`, { params: status ? { status } : {} }),
  
  getAuction: (id) => 
    axios.get(`${API}/auctions/${id}`),
  
  createAuction: (data) => 
    axios.post(`${API}/auctions`, data),
  
  getAuctionTickets: (id) => 
    axios.get(`${API}/auctions/${id}/tickets`),
  
  drawWinner: (id) => 
    axios.post(`${API}/auctions/${id}/draw-winner`),
  
  getMyAuctions: () => 
    axios.get(`${API}/auctions/my/created`),
  
  // Tickets
  purchaseTickets: (auctionId, quantity) => 
    axios.post(`${API}/tickets/purchase`, { auction_id: auctionId, quantity }),
  
  getMyTickets: () => 
    axios.get(`${API}/tickets/my`),
  
  // Balance
  topupBalance: (amount) => 
    axios.post(`${API}/balance/topup`, { amount }),
  
  withdrawEarnings: (amount) => 
    axios.post(`${API}/balance/withdraw`, { amount }),
};
