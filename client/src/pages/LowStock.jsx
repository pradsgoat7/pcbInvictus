import { useState, useEffect } from 'react';
import { getLowStock } from '../api/inventoryApi';
import Table from '../components/Table';
import { formatNumber, getStockStatus, getStockStatusColor } from '../utils/formatters';

const LowStock = () => {
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchLowStock();
  }, []);

  const fetchLowStock = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getLowStock();
      setLowStockItems(res.data || res || []);
    } catch (err) {
      setError('Failed to load low stock data');
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = lowStockItems.filter((item) => {
    if (filter === 'all') return true;
    const status = getStockStatus(item.currentStock, item.minimumStock);
    return status === filter;
  });

  const columns = [
    { key: 'name', header: 'Component Name' },
    { key: 'partNumber', header: 'Part Number' },
    {
      key: 'currentStock',
      header: 'Current Stock',
      render: (val) => (
        <span className={val <= 0 ? 'text-red-600 font-medium' : ''}>
          {formatNumber(val)}
        </span>
      ),
    },
    { key: 'minimumStock', header: 'Min Required', render: (val) => formatNumber(val) },
    {
      key: 'shortage',
      header: 'Shortage',
      render: (_, row) => {
        const shortage = row.minimumStock - row.currentStock;
        return shortage > 0 ? (
          <span className="text-red-600 font-medium">{formatNumber(shortage)}</span>
        ) : (
          '-'
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (_, row) => {
        const status = getStockStatus(row.currentStock, row.minimumStock);
        const colorClass = getStockStatusColor(status);
        return (
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClass}`}>
            {status.replace('-', ' ').toUpperCase()}
          </span>
        );
      },
    },
    { key: 'unit', header: 'Unit' },
    { key: 'supplier', header: 'Supplier' },
  ];

  const statusCounts = {
    all: lowStockItems.length,
    'out-of-stock': lowStockItems.filter((i) => getStockStatus(i.currentStock, i.minimumStock) === 'out-of-stock').length,
    'low-stock': lowStockItems.filter((i) => getStockStatus(i.currentStock, i.minimumStock) === 'low-stock').length,
    'warning': lowStockItems.filter((i) => getStockStatus(i.currentStock, i.minimumStock) === 'warning').length,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Low Stock Alerts</h1>
        <button
          onClick={fetchLowStock}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>
      )}

      {/* Status Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => setFilter('all')}
          className={`p-4 rounded-lg border-2 transition-colors ${
            filter === 'all' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 bg-white hover:bg-gray-50'
          }`}
        >
          <p className="text-sm text-gray-600">All Items</p>
          <p className="text-2xl font-bold text-gray-900">{statusCounts.all}</p>
        </button>
        <button
          onClick={() => setFilter('out-of-stock')}
          className={`p-4 rounded-lg border-2 transition-colors ${
            filter === 'out-of-stock' ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white hover:bg-gray-50'
          }`}
        >
          <p className="text-sm text-red-600">Out of Stock</p>
          <p className="text-2xl font-bold text-red-700">{statusCounts['out-of-stock']}</p>
        </button>
        <button
          onClick={() => setFilter('low-stock')}
          className={`p-4 rounded-lg border-2 transition-colors ${
            filter === 'low-stock' ? 'border-orange-500 bg-orange-50' : 'border-gray-200 bg-white hover:bg-gray-50'
          }`}
        >
          <p className="text-sm text-orange-600">Low Stock</p>
          <p className="text-2xl font-bold text-orange-700">{statusCounts['low-stock']}</p>
        </button>
        <button
          onClick={() => setFilter('warning')}
          className={`p-4 rounded-lg border-2 transition-colors ${
            filter === 'warning' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200 bg-white hover:bg-gray-50'
          }`}
        >
          <p className="text-sm text-yellow-600">Warning</p>
          <p className="text-2xl font-bold text-yellow-700">{statusCounts['warning']}</p>
        </button>
      </div>

      {/* Alert Banner */}
      {statusCounts['out-of-stock'] > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
          <svg className="w-6 h-6 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="font-medium text-red-700">Critical Alert</p>
            <p className="text-sm text-red-600">
              {statusCounts['out-of-stock']} component(s) are out of stock. Immediate action required.
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            {filter === 'all' ? 'All Low Stock Items' : `${filter.replace('-', ' ')} Items`.toUpperCase()}
          </h2>
        </div>
        <Table
          columns={columns}
          data={filteredItems}
          loading={loading}
          emptyMessage="No low stock items found"
        />
      </div>
    </div>
  );
};

export default LowStock;
