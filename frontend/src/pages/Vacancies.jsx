import React, { useState, useEffect } from 'react';

// Toast Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
  const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';

  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slideInLeft flex items-center space-x-2`}>
      <span>{icon}</span>
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 text-white hover:text-gray-200">×</button>
    </div>
  );
};

const Vacancies = () => {
  const [vacancies, setVacancies] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredVacancies, setFilteredVacancies] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingVacancy, setEditingVacancy] = useState(null);
  const [formData, setFormData] = useState({
    role: '',
    title: ''
  });
  const [toast, setToast] = useState(null);

  const API_BASE_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchVacancies();
    fetchStats();
  }, []);

  useEffect(() => {
    // Filter vacancies based on search term
    const filtered = vacancies.filter(vacancy =>
      vacancy.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vacancy.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredVacancies(filtered);
  }, [searchTerm, vacancies]);

  const fetchVacancies = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/vacancies`);
      const data = await response.json();
      
      if (data.success) {
        setVacancies(data.data || []);
      } else {
        setError(data.error || 'Failed to fetch vacancies');
      }
    } catch (err) {
      setError('Failed to connect to the server. Please make sure the backend is running.');
      console.error('Error fetching vacancies:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/vacancies/stats`);
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching vacancy stats:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const url = editingVacancy 
        ? `${API_BASE_URL}/vacancies/${editingVacancy.id}`
        : `${API_BASE_URL}/vacancies`;
      
      const method = editingVacancy ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Reset form and refresh data
        setFormData({ 
          role: '', 
          title: ''
        });
        setShowForm(false);
        setEditingVacancy(null);
        fetchVacancies();
        fetchStats();
        
        setToast({
          message: editingVacancy ? 'Vacancy updated successfully!' : 'Vacancy added successfully!',
          type: 'success'
        });
      } else {
        setToast({
          message: data.error || 'Failed to save vacancy',
          type: 'error'
        });
      }
    } catch (err) {
      setToast({
        message: 'Failed to save vacancy',
        type: 'error'
      });
      console.error('Error saving vacancy:', err);
    }
  };

  const handleEdit = (vacancy) => {
    setEditingVacancy(vacancy);
    setFormData({
      role: vacancy.role,
      title: vacancy.title
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this vacancy?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/vacancies/${id}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        
        if (data.success) {
          fetchVacancies();
          fetchStats();
          setToast({
            message: 'Vacancy deleted successfully!',
            type: 'success'
          });
        } else {
          setToast({
            message: 'Failed to delete vacancy',
            type: 'error'
          });
        }
      } catch (err) {
        setToast({
          message: 'Failed to delete vacancy',
          type: 'error'
        });
        console.error('Error deleting vacancy:', err);
      }
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-GB');
  };



  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <div className="text-red-600 text-xl mr-3">⚠️</div>
          <div>
            <h3 className="text-red-800 font-semibold">Error Loading Vacancies</h3>
            <p className="text-red-600">{error}</p>
            <button 
              onClick={fetchVacancies}
              className="mt-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      
      {/* Statistics Section */}
      {stats && (
        <section className="bg-white p-6 rounded-lg shadow-md mb-6 animate-slideInUp">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Vacancy Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.total_vacancies}</div>
              <div className="text-sm text-blue-800">Total Vacancies</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{stats.unique_roles}</div>
              <div className="text-sm text-purple-800">Unique Roles</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {stats.first_vacancy_date ? new Date(stats.first_vacancy_date).toLocaleDateString() : 'N/A'}
              </div>
              <div className="text-sm text-orange-800">First Vacancy</div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-indigo-600">
                {stats.latest_vacancy_date ? new Date(stats.latest_vacancy_date).toLocaleDateString() : 'N/A'}
              </div>
              <div className="text-sm text-indigo-800">Latest Vacancy</div>
            </div>
          </div>
        </section>
      )}

      {/* Vacancy Form Section */}
      {showForm && (
        <section className="bg-white p-6 rounded-lg shadow-md mb-6 animate-slideInUp">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            {editingVacancy ? 'Edit Vacancy' : 'Add New Vacancy'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Teacher, Administrator"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Mathematics Teacher"
                  required
                />
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingVacancy ? 'Update Vacancy' : 'Add Vacancy'}
              </button>
              <button
                type="button"
                                 onClick={() => {
                   setShowForm(false);
                   setEditingVacancy(null);
                   setFormData({ 
                     role: '', 
                     title: ''
                   });
                 }}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Vacancies List Section */}
      <section className="bg-white p-6 rounded-lg shadow-md animate-slideInUp">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">Job Vacancies</h2>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search vacancies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-300"
            >
              Add Vacancy
            </button>
            <button
              onClick={fetchVacancies}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300"
            >
              Refresh
            </button>
          </div>
        </div>

        {filteredVacancies.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-6xl mb-4">💼</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'No vacancies found' : 'No job vacancies available'}
            </h3>
            <p className="text-gray-500">
              {searchTerm ? 'Try adjusting your search terms' : 'Job vacancies will appear here once they are added'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredVacancies.map((vacancy) => (
              <div key={vacancy.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 animate-fadeIn">
                                 <div className="flex justify-between items-start mb-3">
                   <div className="flex-1">
                     <div className="flex items-center gap-3 mb-2">
                       <h3 className="text-lg font-semibold text-gray-800">{vacancy.title}</h3>
                     </div>
                     <p className="text-blue-600 font-medium">{vacancy.role}</p>
                   </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleEdit(vacancy)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(vacancy.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                
                <div className="text-xs text-gray-500">
                  Created: {formatDateTime(vacancy.created_at)}
                  {vacancy.updated_at !== vacancy.created_at && (
                    <span className="ml-4">Updated: {formatDateTime(vacancy.updated_at)}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredVacancies.length > 0 && (
          <div className="mt-4 text-sm text-gray-500">
            Showing {filteredVacancies.length} of {vacancies.length} vacancies
          </div>
        )}
      </section>
    </>
  );
};

export default Vacancies; 