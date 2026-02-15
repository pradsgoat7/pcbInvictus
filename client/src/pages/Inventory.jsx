import { useState, useEffect } from 'react';
import { getInventory, getLowStock, updateStock, getMovements } from '../api/inventoryApi';
import Table from '../components/Table';
import { formatNumber, formatDateTime, getStockStatus, getStockStatusColor } from '../utils/formatters';

const Inventory = () => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [inventory, setInventory] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Update stock form
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateData, setUpdateData] = useState({
    componentId: '',
    quantity: '',
    type: 'add',
    reason: '',
  });
  const [updateLoading, setUpdateLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'inventory') {
        const res = await getInventory();
        setInventory(res.data || res || []);
      } else {
        const res = await getMovements();
        setMovements(res.data || res || []);
      }
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStock = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setError('');
    setSuccess('');
    try {
      await updateStock({
        componentId: updateData.componentId,
        quantity: parseInt(updateData.quantity),
        type: updateData.type,
        reason: updateData.reason,
      });
      setSuccess('Stock updated successfully');
      setUpdateData({ componentId: '', quantity: '', type: 'add', reason: '' });
      setShowUpdateForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update stock');
    } finally {
      setUpdateLoading(false);
    }
  };

  const inventoryColumns = [
    { key: 'name', header: 'Component Name' },
    { key: 'partNumber', header: 'Part Number' },
    { key: 'currentStock', header: 'Current Stock', render: (val) => formatNumber(val) },
    { key: 'minimumStock', header: 'Min Stock', render: (val) => formatNumber(val) },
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
    { key: 'location', header: 'Location' },
  ];

  const movementColumns = [
    { key: 'componentName', header: 'Component' },
    { key: 'type', header: 'Type', render: (val) => (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
        val === 'in' || val === 'add' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
      }`}>
        {val?.toUpperCase()}
      </span>
    )},
    { key: 'quantity', header: 'Quantity', render: (val) => formatNumber(val) },
    { key: 'reason', header: 'Reason' },
    { key: 'createdAt', header: 'Date', render: (val) => formatDateTime(val) },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
        <button
          onClick={() => setShowUpdateForm(!showUpdateForm)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          {showUpdateForm ? 'Hide Form' : 'Update Stock'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">{success}</div>
      )}

      {/* Update Stock Form */}
      {showUpdateForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Manual Stock Update</h2>
          <form onSubmit={handleUpdateStock} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Component ID</label>
                <input
                  type="text"
                  value={updateData.componentId}
                  onChange={(e) => setUpdateData({ ...updateData, componentId: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="Component ID"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  value={updateData.quantity}
                  onChange={(e) => setUpdateData({ ...updateData, quantity: e.target.value })}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="Quantity"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={updateData.type}
                  onChange={(e) => setUpdateData({ ...updateData, type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                >
                  <option value="add">Add Stock</option>
                  <option value="remove">Remove Stock</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <input
                  type="text"
                  value={updateData.reason}
                  onChange={(e) => setUpdateData({ ...updateData, reason: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="Reason (optional)"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={updateLoading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {updateLoading ? 'Updating...' : 'Update Stock'}
            </button>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('inventory')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'inventory'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Inventory Snapshot
            </button>
            <button
              onClick={() => setActiveTab('movements')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'movements'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Movement History
            </button>
          </nav>
        </div>

        {activeTab === 'inventory' ? (
          <Table
            columns={inventoryColumns}
            data={inventory}
            loading={loading}
            emptyMessage="No inventory data available"
          />
        ) : (
          <Table
            columns={movementColumns}
            data={movements}
            loading={loading}
            emptyMessage="No movement history available"
          />
        )}
      </div>
    </div>
  );
};

export default Inventory;
