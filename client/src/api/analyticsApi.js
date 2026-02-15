import api from './authApi';

// Get consumption analytics
export const getConsumption = async () => {
  const response = await api.get('/api/analytics/consumption');
  return response.data;
};

// Get top components
export const getTopComponents = async () => {
  const response = await api.get('/api/analytics/top-components');
  return response.data;
};

// Get production summary
export const getProductionSummary = async () => {
  const response = await api.get('/api/analytics/production-summary');
  return response.data;
};

// Get low stock analytics
export const getLowStockAnalytics = async () => {
  const response = await api.get('/api/analytics/low-stock');
  return response.data;
};
