import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProductionSummary, getLowStockAnalytics } from '../api/analyticsApi';
import { getProductionLogs, recordProduction, getComponents } from '../api/inventoryApi';
import Chart from '../components/Chart';
import Table from '../components/Table';
import { formatNumber, formatDateTime } from '../utils/formatters';

const Dashboard = () => {
  const [stats, setStats] = useState({ totalProduction: 0, lowStockCount: 0, componentsCount: 0 });
  const [productionSummary, setProductionSummary] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [recentProduction, setRecentProduction] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Production form state
  const [showProductionForm, setShowProductionForm] = useState(false);
  const [components, setComponents] = useState([]);
  const [productionData, setProductionData] = useState({ pcbId: '', quantity: '' });
  const [productionResult, setProductionResult] = useState(null);
  const [productionLoading, setProductionLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [summaryRes, lowStockRes, productionRes, componentsRes] = await Promise.all([
        getProductionSummary().catch(() => ({ data: [] })),
        getLowStockAnalytics().catch(() => ({ data: [] })),
        getProductionLogs().catch(() => ({ data: [] })),
        getComponents().catch(() => ({ data: [] })),
      ]);

      const summaryData = summaryRes.data || summaryRes || [];
      const lowStockData = lowStockRes.data || lowStockRes || [];
      const productionData = productionRes.data || productionRes || [];
      const componentsData = componentsRes.data || componentsRes || [];

      setProductionSummary(Array.isArray(summaryData) ? summaryData : []);
      setLowStockItems(Array.isArray(lowStockData) ? lowStockData.slice(0, 5) : []);
      setRecentProduction(Array.isArray(productionData) ? productionData.slice(0, 5) : []);
      setComponents(Array.isArray(componentsData) ? componentsData : []);

      setStats({
        totalProduction: Array.isArray(productionData) ? productionData.length : 0,
        lowStockCount: Array.isArray(lowStockData) ? lowStockData.length : 0,
        componentsCount: Array.isArray(componentsData) ? componentsData.length : 0,
      });
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRecordProduction = async (e) => {
    e.preventDefault();
    setProductionLoading(true);
    setProductionResult(null);
    try {
      const result = await recordProduction({
        pcbId: productionData.pcbId,
        quantity: parseInt(productionData.quantity),
      });
      setProductionResult(result);
      setProductionData({ pcbId: '', quantity: '' });
      fetchDashboardData();
    } catch (err) {
      setProductionResult({ error: err.response?.data?.message || 'Production recording failed' });
    } finally {
      setProductionLoading(false);
    }
  };

  const productionColumns = [
    { key: 'pcbId', header: 'PCB ID' },
    { key: 'quantity', header: 'Quantity', render: (val) => formatNumber(val) },
    { key: 'createdAt', header: 'Date', render: (val) => formatDateTime(val) },
  ];

  const lowStockColumns = [
    { key: 'name', header: 'Component' },
    { key: 'currentStock', header: 'Current', render: (val) => formatNumber(val) },
    { key: 'minimumStock', header: 'Minimum', render: (val) => formatNumber(val) },
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="h-80 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={() => setShowProductionForm(!showProductionForm)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          {showProductionForm ? 'Hide Form' : 'Record Production'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>
      )}

      {/* Production Form */}
      {showProductionForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Record Production</h2>
          <form onSubmit={handleRecordProduction} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">PCB ID</label>
                <input
                  type="text"
                  value={productionData.pcbId}
                  onChange={(e) => setProductionData({ ...productionData, pcbId: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="Enter PCB ID"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  value={productionData.quantity}
                  onChange={(e) => setProductionData({ ...productionData, quantity: e.target.value })}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="Enter quantity"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={productionLoading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {productionLoading ? 'Recording...' : 'Record Production'}
            </button>
          </form>

          {/* Production Result */}
          {productionResult && (
            <div className={`mt-4 p-4 rounded-lg ${productionResult.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
              {productionResult.error ? (
                <p>{productionResult.error}</p>
              ) : (
                <div>
                  <p className="font-medium">Production recorded successfully!</p>
                  {productionResult.consumption && (
                    <div className="mt-2">
                      <p className="text-sm font-medium">Components Consumed:</p>
                      <ul className="mt-1 text-sm">
                        {productionResult.consumption.map((item, idx) => (
                          <li key={idx}>
                            {item.componentName || item.component}: {formatNumber(item.quantity)} units
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Production</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.totalProduction)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-full">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Low Stock Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.lowStockCount)}</p>
            </div>
          </div>
          <Link to="/low-stock" className="mt-3 block text-sm text-primary-600 hover:text-primary-700">
            View all alerts →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Components</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.componentsCount)}</p>
            </div>
          </div>
          <Link to="/inventory" className="mt-3 block text-sm text-primary-600 hover:text-primary-700">
            View inventory →
          </Link>
        </div>
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Chart
          type="bar"
          data={productionSummary}
          dataKey="count"
          xAxisKey="date"
          title="Production Summary"
          loading={loading}
        />

        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Low Stock Alerts</h3>
          </div>
          <Table
            columns={lowStockColumns}
            data={lowStockItems}
            loading={loading}
            emptyMessage="No low stock items"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-800">Recent Production</h3>
          <Link to="/inventory" className="text-sm text-primary-600 hover:text-primary-700">
            View all →
          </Link>
        </div>
        <Table
          columns={productionColumns}
          data={recentProduction}
          loading={loading}
          emptyMessage="No production records"
        />
      </div>
    </div>
  );
};

export default Dashboard;
