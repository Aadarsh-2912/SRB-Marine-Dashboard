import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import ExamResults from './pages/ExamResults';
import Vacancies from './pages/Vacancies';
import Contact from './pages/Contact';

// Shared Sidebar Component
const Sidebar = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Student Results', icon: '🎓', component: ExamResults },
    { path: '/vacancies', label: 'Vacancies', icon: '💼', component: Vacancies },
    { path: '/contact', label: 'Contact Messages', icon: '✉️', component: Contact },
  ];

  return (
    <aside className="w-64 bg-blue-800 text-white flex flex-col animate-slideInLeft">
      <div className="p-6 text-2xl font-bold border-b border-blue-700">
        Admin Dashboard
      </div>
      <nav className="flex-grow mt-6">
        <ul>
          {navItems.map((item) => (
            <li key={item.path} className="mb-2">
              <Link
                to={item.path}
                className={`flex items-center p-4 mx-4 rounded-lg transition-colors duration-300 hover:bg-blue-600 ${
                  location.pathname === item.path ? 'bg-blue-700' : ''
                }`}
              >
                <span className="mr-3">{item.icon}</span> {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-6 border-t border-blue-700 text-center">
        <div className="text-lg font-semibold">Admin User</div>
        <div className="text-sm text-blue-300">admin@example.com</div>
      </div>
    </aside>
  );
};

// Main Layout Component
const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-grow p-6 bg-gray-100 animate-fadeIn">
        {children}
      </main>
    </div>
  );
};

// Top Bar Component
const TopBar = ({ title }) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
      <div className="flex items-center space-x-4">
        <button className="text-gray-600 hover:text-blue-600 transition-colors duration-300">
          🔔
        </button>
        <button className="text-gray-600 hover:text-blue-600 transition-colors duration-300">
          ⚙️
        </button>
      </div>
    </div>
  );
};

// Wrapper components for each page
const ExamResultsPage = () => (
  <DashboardLayout>
    <TopBar title="Student Exam Results" />
    <ExamResults />
  </DashboardLayout>
);

const VacanciesPage = () => (
  <DashboardLayout>
    <TopBar title="Manage Vacancies" />
    <Vacancies />
  </DashboardLayout>
);

const ContactPage = () => (
  <DashboardLayout>
    <TopBar title="Contact Messages" />
    <Contact />
  </DashboardLayout>
);

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ExamResultsPage />} />
        <Route path="/vacancies" element={<VacanciesPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Routes>
    </Router>
  );
}

export default App;
