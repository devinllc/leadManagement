'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({
    totalLeads: 0,
    statusCounts: { new: 0, 'follow-up': 0, converted: 0, lost: 0 }
  });
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingLead, setUpdatingLead] = useState(null);
  const router = useRouter();

  useEffect(() => {
    fetchUser();
    fetchMyLeads(currentPage);
  }, [currentPage]);

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyLeads = async (page = 1) => {
    try {
      const response = await fetch(`/api/leads/my-leads?page=${page}&limit=10`);
      if (response.ok) {
        const data = await response.json();
        setLeads(data.leads);
        setPagination(data.pagination);
        setStats({
          totalLeads: data.pagination.totalLeads,
          statusCounts: data.statusCounts
        });
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateLeadStatus = async (leadId, status, remarks) => {
    setUpdatingLead(leadId);
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, remarks }),
      });

      if (response.ok) {
        fetchMyLeads(currentPage); // Refresh leads
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update lead');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    } finally {
      setUpdatingLead(null);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      'new': 'bg-blue-100 text-blue-800',
      'follow-up': 'bg-yellow-100 text-yellow-800',
      'converted': 'bg-green-100 text-green-800',
      'lost': 'bg-red-100 text-red-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Lead Management - User Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold">T</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        My Total Leads
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.totalLeads}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold">N</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        New Leads
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.statusCounts.new}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold">F</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Follow-up
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.statusCounts['follow-up']}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold">C</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Converted
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.statusCounts.converted}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Leads Table */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                My Assigned Leads ({stats.totalLeads})
              </h3>
              
              {leads.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No leads assigned to you yet.</p>
                  <p className="text-sm mt-2">Contact your admin to get leads assigned.</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Name & Contact
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Course & Source
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Remarks
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {leads.map((lead) => (
                          <LeadRow 
                            key={lead._id} 
                            lead={lead} 
                            onUpdate={updateLeadStatus}
                            isUpdating={updatingLead === lead._id}
                            getStatusBadge={getStatusBadge}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                      <div className="text-sm text-gray-700">
                        Showing page {pagination.currentPage} of {pagination.totalPages}
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setCurrentPage(currentPage - 1)}
                          disabled={!pagination.hasPrev}
                          className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
                        >
                          Previous
                        </button>
                        <button
                          onClick={() => setCurrentPage(currentPage + 1)}
                          disabled={!pagination.hasNext}
                          className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// LeadRow component for individual lead management
function LeadRow({ lead, onUpdate, isUpdating, getStatusBadge }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    status: lead.status,
    remarks: lead.remarks || ''
  });

  const handleSave = () => {
    onUpdate(lead._id, editData.status, editData.remarks);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      status: lead.status,
      remarks: lead.remarks || ''
    });
    setIsEditing(false);
  };

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <div className="text-sm font-medium text-gray-900">{lead.name}</div>
        <div className="text-sm text-gray-500">{lead.callingNumber}</div>
        {lead.whatsappNumber && (
          <div className="text-sm text-gray-500">WA: {lead.whatsappNumber}</div>
        )}
        {lead.comment && (
          <div className="text-xs text-gray-400 mt-1">{lead.comment}</div>
        )}
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900">{lead.courseInterested || '-'}</div>
        <div className="text-sm text-gray-500">{lead.leadBy || '-'}</div>
      </td>
      <td className="px-6 py-4">
        {isEditing ? (
          <select
            value={editData.status}
            onChange={(e) => setEditData({...editData, status: e.target.value})}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="new">New</option>
            <option value="follow-up">Follow-up</option>
            <option value="converted">Converted</option>
            <option value="lost">Lost</option>
          </select>
        ) : (
          getStatusBadge(lead.status)
        )}
      </td>
      <td className="px-6 py-4">
        {isEditing ? (
          <textarea
            value={editData.remarks}
            onChange={(e) => setEditData({...editData, remarks: e.target.value})}
            className="text-sm border border-gray-300 rounded px-2 py-1 w-full"
            rows="2"
            placeholder="Add remarks..."
          />
        ) : (
          <div className="text-sm text-gray-900">{lead.remarks || '-'}</div>
        )}
      </td>
      <td className="px-6 py-4">
        {isEditing ? (
          <div className="flex space-x-2">
            <button
              onClick={handleSave}
              disabled={isUpdating}
              className="text-green-600 hover:text-green-900 text-sm disabled:opacity-50"
            >
              {isUpdating ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={handleCancel}
              disabled={isUpdating}
              className="text-gray-600 hover:text-gray-900 text-sm disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="text-blue-600 hover:text-blue-900 text-sm"
          >
            Edit
          </button>
        )}
      </td>
    </tr>
  );
}