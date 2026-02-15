import api from './authApi';

// Get all components
export const getComponents = async () => {
  const response = await api.get('/api/components');
  return response.data;
};

// Record production (CORE FEATURE)
export const recordProduction = async (productionData) => {
  const response = await api.post('/api/production', productionData);
  return response.data;
};

// Get production logs
export const getProductionLogs = async () => {
  const response = await api.get('/api/production');
  return response.data;
};

// Get inventory snapshot
export const getInventory = async () => {
  const response = await api.get('/api/inventory');
  return response.data;
};

// Get low stock components
export const getLowStock = async () => {
  const response = await api.get('/api/inventory/low-stock');
  return response.data;
};

// Manual stock update
export const updateStock = async (updateData) => {
  const response = await api.post('/api/inventory/update', updateData);
  return response.data;
};

// Get stock movement history
export const getMovements = async () => {
  const response = await api.get('/api/inventory/movements');
  return response.data;
};
