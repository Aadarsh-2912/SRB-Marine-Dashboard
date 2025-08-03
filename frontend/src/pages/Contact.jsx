import React, { useState, useEffect } from 'react';

const Contact = () => {
  const [contacts, setContacts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const API_BASE_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchContacts();
    fetchStats();
  }, []);

  useEffect(() => {
    // Filter contacts based on search term
    const filtered = contacts.filter(contact =>
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.message.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredContacts(filtered);
  }, [searchTerm, contacts]);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/contacts`);
      const data = await response.json();
      
      if (data.success) {
        setContacts(data.data || []);
      } else {
        setError(data.error || 'Failed to fetch contacts');
      }
    } catch (err) {
      setError('Failed to connect to the server. Please make sure the backend is running.');
      console.error('Error fetching contacts:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/stats`);
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching contact stats:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const url = editingContact 
        ? `${API_BASE_URL}/contacts/${editingContact.id}`
        : `${API_BASE_URL}/contacts`;
      
      const method = editingContact ? 'PUT' : 'POST';
      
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
        setFormData({ name: '', email: '', message: '' });
        setShowForm(false);
        setEditingContact(null);
        fetchContacts();
        fetchStats();
        
        alert(editingContact ? 'Contact updated successfully!' : 'Contact added successfully!');
      } else {
        alert(data.error || 'Failed to save contact');
      }
    } catch (err) {
      alert('Failed to save contact');
      console.error('Error saving contact:', err);
    }
  };

  const handleEdit = (contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      email: contact.email,
      message: contact.message
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        
        if (data.success) {
          fetchContacts();
          fetchStats();
          alert('Contact deleted successfully!');
        } else {
          alert('Failed to delete contact');
        }
      } catch (err) {
        alert('Failed to delete contact');
        console.error('Error deleting contact:', err);
      }
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-GB');
  };

  const truncateMessage = (message, maxLength = 100) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + '...';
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
            <h3 className="text-red-800 font-semibold">Error Loading Contacts</h3>
            <p className="text-red-600">{error}</p>
            <button 
              onClick={fetchContacts}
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
      {/* Statistics Section */}
      {stats && (
        <section className="bg-white p-6 rounded-lg shadow-md mb-6 animate-slideInUp">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Contact Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.total_contacts}</div>
              <div className="text-sm text-blue-800">Total Contacts</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.contacts_last_7_days}</div>
              <div className="text-sm text-green-800">Last 7 Days</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{stats.contacts_last_30_days}</div>
              <div className="text-sm text-purple-800">Last 30 Days</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {stats.first_contact_date ? new Date(stats.first_contact_date).toLocaleDateString() : 'N/A'}
              </div>
              <div className="text-sm text-orange-800">First Contact</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {stats.latest_contact_date ? new Date(stats.latest_contact_date).toLocaleDateString() : 'N/A'}
              </div>
              <div className="text-sm text-red-800">Latest Contact</div>
            </div>
          </div>
        </section>
      )}

      {/* Contact Form Section */}
      {showForm && (
        <section className="bg-white p-6 rounded-lg shadow-md mb-6 animate-slideInUp">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            {editingContact ? 'Edit Contact' : 'Add New Contact'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingContact ? 'Update Contact' : 'Add Contact'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingContact(null);
                  setFormData({ name: '', email: '', message: '' });
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Contacts List Section */}
      <section className="bg-white p-6 rounded-lg shadow-md animate-slideInUp">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">Contact Messages</h2>
                         <div className="flex items-center space-x-4">
                 <div className="relative">
                   <input
                     type="text"
                     placeholder="Search contacts..."
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                   />
                   <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                 </div>
                 <button
                   onClick={fetchContacts}
                   className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300"
                 >
                   Refresh
                 </button>
               </div>
        </div>

        {filteredContacts.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-6xl mb-4">📧</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'No contacts found' : 'No contact messages available'}
            </h3>
            <p className="text-gray-500">
              {searchTerm ? 'Try adjusting your search terms' : 'Contact messages will appear here once they are added'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredContacts.map((contact) => (
              <div key={contact.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 animate-fadeIn">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">{contact.name}</h3>
                    <p className="text-blue-600">{contact.email}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleEdit(contact)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(contact.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-gray-700 mb-3">{truncateMessage(contact.message)}</p>
                <div className="text-xs text-gray-500">
                  Created: {formatDateTime(contact.created_at)}
                  {contact.updated_at !== contact.created_at && (
                    <span className="ml-4">Updated: {formatDateTime(contact.updated_at)}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredContacts.length > 0 && (
          <div className="mt-4 text-sm text-gray-500">
            Showing {filteredContacts.length} of {contacts.length} contacts
          </div>
        )}
      </section>
    </>
  );
};

export default Contact; 