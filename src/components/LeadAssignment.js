'use client';

import { useState, useEffect } from 'react';

export default function LeadAssignment({ onAssignmentSuccess }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [formData, setFormData] = useState({
    userId: '',
    numberOfLeads: '',
    assignmentType: 'newest'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        // Filter out admin users for assignment
        setUsers(data.users.filter(user => user.role === 'user'));
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignLeads = async (e) => {
    e.preventDefault();
    setAssigning(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/leads/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: formData.userId,
          numberOfLeads: parseInt(formData.numberOfLeads),
          assignmentType: formData.assignmentType
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message);
        setFormData({ userId: '', numberOfLeads: '', assignmentType: 'newest' });
        
        // Call callback to refresh parent component
        if (onAssignmentSuccess) {
          onAssignmentSuccess();
        }
      } else {
        if (data.availableCount !== undefined) {
          setError(`${data.error}. Would you like to assign ${data.availableCount} leads instead?`);
        } else {
          setError(data.error || 'Failed to assign leads');
        }
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setAssigning(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-center">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
          Assign Leads to Users
        </h3>

        {users.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No users available for lead assignment.</p>
            <p className="text-sm mt-2">Create some users first to assign leads.</p>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm text-green-600">{success}</p>
              </div>
            )}

            <form onSubmit={handleAssignLeads} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select User
                  </label>
                  <select
                    name="userId"
                    required
                    value={formData.userId}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Choose a user...</option>
                    {users.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Number of Leads
                  </label>
                  <input
                    type="number"
                    name="numberOfLeads"
                    required
                    min="1"
                    max="100"
                    value={formData.numberOfLeads}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assignment Type
                  </label>
                  <select
                    name="assignmentType"
                    value={formData.assignmentType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="newest">Newest Leads First</option>
                    <option value="oldest">Oldest Leads First</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={assigning}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-md text-sm font-medium"
                >
                  {assigning ? 'Assigning...' : 'Assign Leads'}
                </button>
              </div>
            </form>

            <div className="mt-6 p-4 bg-blue-50 rounded-md">
              <h4 className="font-medium text-blue-900 mb-2">Assignment Rules:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Only unassigned leads will be assigned</li>
                <li>• Leads are assigned based on creation date (newest or oldest first)</li>
                <li>• Each lead can only be assigned to one user at a time</li>
                <li>• Maximum 100 leads can be assigned at once</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}