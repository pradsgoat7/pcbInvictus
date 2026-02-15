import { useState, useEffect } from 'react';
import { getConsumption, getTopComponents, getProductionSummary, getLowStockAnalytics } from '../api/analyticsApi';
import Chart from '../components/Chart';

const Analytics = () => {
  const [consumption, setConsumption] = useState([]);
  const [topComponents, setTopComponents] = useState([]);
  const [productionSummary, setProductionSummary] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const [consumptionRes, topRes, summaryRes, lowStockRes] = await Promise.all([
        getConsumption().catch(() => ({ data: [] })),
        getTopComponents().catch(() => ({ data: [] })),
        getProductionSummary().catch(() => ({ data: [] })),
        getLowStockAnalytics().catch(() => ({ data: [] })),
      ]);

      setConsumption(consumptionRes.data || consumptionRes || []);
      setTopComponents(topRes.data || topRes || []);
      setProductionSummary(summaryRes.data || summaryRes || []);
      setLowStock(lowStockRes.data || lowStockRes || []);
    } catch (err) {
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Analytics</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6">
              <div className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <button
          onClick={fetchAnalytics}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Consumption Chart */}
        <Chart
          type="line"
          data={consumption}
          dataKey="value"
          xAxisKey="date"
          title="Component Consumption Over Time"
          loading={loading}
          height={300}
        />

        {/* Top Components Chart */}
        <Chart
          type="bar"
          data={topComponents}
          dataKey="count"
          xAxisKey="name"
          title="Top Consumed Components"
          loading={loading}
          height={300}
        />

        {/* Production Summary Chart */}
        <Chart
          type="bar"
          data={productionSummary}
          dataKey="count"
          xAxisKey="date"
          title="Production Summary"
          loading={loading}
          height={300}
        />

        {/* Low Stock Analytics */}
        <Chart
          type="pie"
          data={lowStock.slice(0, 8)}
          dataKey="currentStock"
          xAxisKey="name"
          title="Low Stock Distribution"
          loading={loading}
          height={300}
        />
      </div>

      {/* Summary Stats */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Summary Statistics</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-600">Total Consumption Records</p>
            <p className="text-2xl font-bold text-blue-700">{consumption.length}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-green-600">Top Components Tracked</p>
            <p className="text-2xl font-bold text-green-700">{topComponents.length}</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-600">Production Days</p>
            <p className="text-2xl font-bold text-purple-700">{productionSummary.length}</p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg">
            <p className="text-sm text-red-600">Low Stock Items</p>
            <p className="text-2xl font-bold text-red-700">{lowStock.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
