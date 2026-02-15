import { useState } from 'react';
import { uploadBajaj, uploadAtomberg } from '../api/uploadApi';
import FileUpload from '../components/FileUpload';
import Table from '../components/Table';

const UploadData = () => {
  const [bajajResult, setBajajResult] = useState(null);
  const [atombergResult, setAtombergResult] = useState(null);
  const [bajajLoading, setBajajLoading] = useState(false);
  const [atombergLoading, setAtombergLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBajajUpload = async (file) => {
    setBajajLoading(true);
    setError('');
    setBajajResult(null);
    try {
      const result = await uploadBajaj(file);
      setBajajResult(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload Bajaj BOM file');
    } finally {
      setBajajLoading(false);
    }
  };

  const handleAtombergUpload = async (file) => {
    setAtombergLoading(true);
    setError('');
    setAtombergResult(null);
    try {
      const result = await uploadAtomberg(file);
      setAtombergResult(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload Atomberg production file');
    } finally {
      setAtombergLoading(false);
    }
  };

  const processedColumns = [
    { key: 'row', header: 'Row' },
    { key: 'data', header: 'Data', render: (val) => JSON.stringify(val).substring(0, 100) + '...' },
    { key: 'status', header: 'Status', render: (val) => (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
        val === 'success' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
      }`}>
        {val?.toUpperCase() || 'SUCCESS'}
      </span>
    )},
  ];

  const failureColumns = [
    { key: 'row', header: 'Row' },
    { key: 'reason', header: 'Reason' },
    { key: 'data', header: 'Data', render: (val) => val ? JSON.stringify(val).substring(0, 50) + '...' : '-' },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Upload Data</h1>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bajaj Upload */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Bajaj BOM Upload</h2>
          <p className="text-sm text-gray-600 mb-4">
            Upload Bajaj Bill of Materials (BOM) Excel file to import component data.
          </p>
          <FileUpload
            onUpload={handleBajajUpload}
            label="Bajaj BOM File"
            description="Upload Bajaj BOM Excel file"
            loading={bajajLoading}
          />

          {bajajResult && (
            <div className="mt-4">
              <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg mb-4">
                <p className="font-medium">{bajajResult.message}</p>
                <p className="text-sm mt-1">Processed rows: {bajajResult.processedRows}</p>
              </div>
            </div>
          )}
        </div>

        {/* Atomberg Upload */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Atomberg Production Upload</h2>
          <p className="text-sm text-gray-600 mb-4">
            Upload Atomberg production Excel file to record production data.
          </p>
          <FileUpload
            onUpload={handleAtombergUpload}
            label="Atomberg Production File"
            description="Upload Atomberg production Excel file"
            loading={atombergLoading}
          />

          {atombergResult && (
            <div className="mt-4">
              <div className={`p-4 border rounded-lg mb-4 ${
                atombergResult.failures?.length > 0 
                  ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                  : 'bg-green-50 border-green-200 text-green-700'
              }`}>
                <p className="font-medium">{atombergResult.message}</p>
                <p className="text-sm mt-1">Processed rows: {atombergResult.processedRows}</p>
                {atombergResult.failures?.length > 0 && (
                  <p className="text-sm">Failed rows: {atombergResult.failures.length}</p>
                )}
              </div>

              {/* Show failures if any */}
              {atombergResult.failures && atombergResult.failures.length > 0 && (
                <div>
                  <h3 className="text-md font-medium text-gray-800 mb-2">Failed Rows</h3>
                  <Table
                    columns={failureColumns}
                    data={atombergResult.failures}
                    emptyMessage="No failures"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Upload Instructions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Bajaj BOM Format</h3>
            <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>Excel file (.xlsx, .xls)</li>
              <li>Required columns: Part Number, Description, Quantity</li>
              <li>Additional columns: Unit, Category, Supplier</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Atomberg Production Format</h3>
            <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>Excel file (.xlsx, .xls)</li>
              <li>Required columns: PCB ID, Quantity, Date</li>
              <li>Production records will auto-consume components</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadData;
