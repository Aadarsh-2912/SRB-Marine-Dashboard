import React, { useState, useEffect } from 'react';

const ExamResults = () => {
  const [examResults, setExamResults] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredResults, setFilteredResults] = useState([]);

  const API_BASE_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchExamResults();
    fetchStats();
  }, []);

  useEffect(() => {
    // Filter results based on search term
    const filtered = examResults.filter(result =>
      result.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.phone_number.includes(searchTerm)
    );
    setFilteredResults(filtered);
  }, [searchTerm, examResults]);

  const fetchExamResults = async () => {
    try {
      setLoading(true);
      console.log('Fetching exam results...');
      const response = await fetch(`${API_BASE_URL}/exam-results`);
      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);
      
      if (data.success) {
        setExamResults(data.data || []);
      } else {
        setError(data.error || 'Failed to fetch exam results');
      }
    } catch (err) {
      console.error('Error fetching exam results:', err);
      setError('Failed to connect to the server. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      console.log('Fetching stats...');
      const response = await fetch(`${API_BASE_URL}/exam-results/stats`);
      console.log('Stats response status:', response.status);
      const data = await response.json();
      console.log('Stats response data:', data);
      
      if (data.success) {
        console.log('Setting stats:', data.data);
        setStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this exam result?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/exam-results/${id}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        
        if (data.success) {
          // Refresh the data
          fetchExamResults();
          fetchStats();
        } else {
          alert('Failed to delete exam result');
        }
      } catch (err) {
        alert('Failed to delete exam result');
        console.error('Error deleting exam result:', err);
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-GB');
  };

  const getMarksColor = (percentage) => {
    if (percentage >= 35) return 'text-green-600 font-semibold';
    if (percentage >= 25) return 'text-yellow-600 font-semibold';
    return 'text-red-600 font-semibold';
  };

  const getStatusBadge = (percentage) => {
    if (percentage >= 35) return 'bg-green-100 text-green-800';
    if (percentage >= 25) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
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
            <h3 className="text-red-800 font-semibold">Error Loading Exam Results</h3>
            <p className="text-red-600">{error}</p>
            <button 
              onClick={fetchExamResults}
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
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Exam Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.total_exams}</div>
              <div className="text-sm text-blue-800">Total Exams</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {typeof stats.average_percentage === 'number' ? stats.average_percentage.toFixed(1) : '0.0'}%
              </div>
              <div className="text-sm text-green-800">Average Score</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{stats.passed_count}</div>
              <div className="text-sm text-purple-800">Passed</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{stats.failed_count}</div>
              <div className="text-sm text-red-800">Failed</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{stats.unique_students}</div>
              <div className="text-sm text-orange-800">Unique Students</div>
            </div>
          </div>
        </section>
      )}

      {/* Exam Results Section */}
      <section className="bg-white p-6 rounded-lg shadow-md animate-slideInUp">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">Exam Results</h2>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
            </div>
            <button 
              onClick={fetchExamResults}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300"
            >
              Refresh
            </button>
          </div>
        </div>

        {filteredResults.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'No results found' : 'No exam results available'}
            </h3>
            <p className="text-gray-500">
              {searchTerm ? 'Try adjusting your search terms' : 'Exam results will appear here once they are added'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <th className="py-3 px-4">STUDENT ID</th>
                  <th className="py-3 px-4">NAME</th>
                  <th className="py-3 px-4">DATE OF BIRTH</th>
                  <th className="py-3 px-4">PHONE</th>
                  <th className="py-3 px-4">MARKS</th>
                  <th className="py-3 px-4">PERCENTAGE</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4">EXAM DATE</th>
                  <th className="py-3 px-4">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((result, index) => (
                  <tr key={result.id} className="border-b border-gray-200 hover:bg-gray-50 animate-fadeIn">
                    <td className="py-3 px-4 text-sm text-gray-700 font-medium">{result.student_id}</td>
                    <td className="py-3 px-4 text-sm text-gray-700 font-medium">{result.student_name}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">{formatDate(result.date_of_birth)}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">{result.phone_number}</td>
                    <td className="py-3 px-4 text-sm font-semibold">
                      {result.marks_obtained}/{result.total_marks}
                    </td>
                    <td className={`py-3 px-4 text-sm ${getMarksColor(result.percentage)}`}>
                      {result.percentage}%
                    </td>
                                         <td className="py-3 px-4">
                       <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(result.percentage)}`}>
                         {result.percentage >= 35 ? 'Pass' : result.percentage >= 25 ? 'Average' : 'Fail'}
                       </span>
                     </td>
                    <td className="py-3 px-4 text-sm text-gray-700">{formatDateTime(result.exam_date)}</td>
                    <td className="py-3 px-4 text-sm">
                      <button className="text-blue-600 hover:text-blue-800 mr-3">View</button>
                      <button 
                        onClick={() => handleDelete(result.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredResults.length > 0 && (
          <div className="mt-4 text-sm text-gray-500">
            Showing {filteredResults.length} of {examResults.length} results
          </div>
        )}
      </section>
    </>
  );
};

export default ExamResults; 