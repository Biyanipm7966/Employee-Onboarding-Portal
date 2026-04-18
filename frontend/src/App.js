import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import EmployeeDetail from './pages/EmployeeDetail';
import NewEmployee from './pages/NewEmployee';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="sidebar">
          <div className="logo">
            <span className="logo-icon">🏢</span>
            <span className="logo-text">Onboarding</span>
          </div>
          <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            Dashboard
          </NavLink>
          <NavLink to="/new" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            + New Employee
          </NavLink>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/employee/:id" element={<EmployeeDetail />} />
            <Route path="/new" element={<NewEmployee />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
