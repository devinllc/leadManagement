'use client';

import { useState } from 'react';

export default function ExcelUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setError('');
    setSuccess('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/leads/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message);
        setFile(null);
        // Reset file input
        e.target.reset();
        
        // Call callback to refresh parent component
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      } else {
        if (data.validationErrors) {
          let errorMessage = `Validation errors found in ${data.errorRows} rows:\n\n`;
          data.validationErrors.slice(0, 5).forEach(error => {
            errorMessage += `Row ${error.row}: ${error.errors.join(', ')}\n`;
          });
          if (data.validationErrors.length > 5) {
            errorMessage += `... and ${data.validationErrors.length - 5} more errors`;
          }
          setError(errorMessage);
        } else {
          setError(data.error || 'Upload failed');
        }
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Upload Leads from Excel</h3>
      
      <div className="mb-4 p-4 bg-blue-50 rounded-md">
        <h4 className="font-medium text-blue-900 mb-2">Required Excel Columns:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Name</strong> (required)</li>
          <li>• <strong>Calling Number</strong> (required)</li>
          <li>• <strong>WhatsApp Number</strong> (optional)</li>
          <li>• <strong>Course Interested</strong> (optional)</li>
          <li>• <strong>Comment</strong> (optional)</li>
          <li>• <strong>Lead By</strong> (optional)</li>
        </ul>
        <p className="text-xs text-blue-600 mt-2">
          Column names are case-insensitive and can have variations (e.g., "Phone" for "Calling Number")
        </p>
      </div>

      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Excel File (.xls or .xlsx)
          </label>
          <input
            type="file"
            accept=".xls,.xlsx"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600 whitespace-pre-line">{error}</p>
          </div>
        )}

        {success && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-600">{success}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={!file || uploading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md text-sm font-medium"
        >
          {uploading ? 'Uploading...' : 'Upload Leads'}
        </button>
      </form>
    </div>
  );
}