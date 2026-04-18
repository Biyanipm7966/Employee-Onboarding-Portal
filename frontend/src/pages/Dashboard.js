import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEmployees } from '../api';

function ProgressBar({ value, max }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div style={{ marginBottom: '0.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>
        <span>{value}/{max} tasks</span>
        <span>{pct}%</span>
      </div>
      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status.replace('_', ' ')}</span>;
}

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    getEmployees()
      .then(setEmployees)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? employees : employees.filter(e => e.status === filter);

  const stats = {
    total: employees.length,
    pending: employees.filter(e => e.status === 'pending').length,
    in_progress: employees.filter(e => e.status === 'in_progress').length,
    completed: employees.filter(e => e.status === 'completed').length,
  };

  if (loading) return <div style={{ padding: '2rem', color: 'var(--muted)' }}>Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Employee Onboarding Dashboard</h1>
        <button className="btn-primary" onClick={() => navigate('/new')}>+ Add Employee</button>
      </div>

      <div className="stats-row">
        {[
          { label: 'Total', value: stats.total, key: 'all' },
          { label: 'Pending', value: stats.pending, key: 'pending' },
          { label: 'In Progress', value: stats.in_progress, key: 'in_progress' },
          { label: 'Completed', value: stats.completed, key: 'completed' },
        ].map(s => (
          <div
            key={s.key}
            className="card stat-card"
            style={{ cursor: 'pointer', outline: filter === s.key ? '2px solid var(--primary)' : 'none' }}
            onClick={() => setFilter(s.key)}
          >
            <div className="stat-num">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state card card-body">
          <h3>No employees found</h3>
          <p style={{ marginBottom: '1rem' }}>Add a new employee to get started.</p>
          <button className="btn-primary" onClick={() => navigate('/new')}>+ Add Employee</button>
        </div>
      ) : (
        <div className="employee-grid">
          {filtered.map(emp => (
            <div key={emp.id} className="card employee-card" onClick={() => navigate(`/employee/${emp.id}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <div className="emp-name">{emp.name}</div>
                  <div className="emp-meta">{emp.role} · {emp.department}</div>
                </div>
                <StatusBadge status={emp.status} />
              </div>
              <ProgressBar value={emp.completed_tasks || 0} max={emp.total_tasks || 0} />
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
                Start: {emp.start_date}{emp.manager ? ` · Manager: ${emp.manager}` : ''}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
