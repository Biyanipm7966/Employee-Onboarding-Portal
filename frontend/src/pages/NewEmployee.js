import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEmployee } from '../api';

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal'];

export default function NewEmployee() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', department: '', role: '', start_date: '', manager: ''
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const emp = await createEmployee(form);
      navigate(`/employee/${emp.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create employee');
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <div className="page-header">
        <h1 className="page-title">New Employee</h1>
        <button className="btn-ghost" onClick={() => navigate('/')}>← Back</button>
      </div>

      <div className="card card-body">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input value={form.name} onChange={set('name')} placeholder="Jane Smith" required />
            </div>
            <div className="form-group">
              <label>Work Email *</label>
              <input type="email" value={form.email} onChange={set('email')} placeholder="jane@company.com" required />
            </div>
            <div className="form-group">
              <label>Department *</label>
              <select value={form.department} onChange={set('department')} required>
                <option value="">Select department</option>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Role / Title *</label>
              <input value={form.role} onChange={set('role')} placeholder="Software Engineer" required />
            </div>
            <div className="form-group">
              <label>Start Date *</label>
              <input type="date" value={form.start_date} onChange={set('start_date')} required />
            </div>
            <div className="form-group">
              <label>Manager</label>
              <input value={form.manager} onChange={set('manager')} placeholder="John Doe" />
            </div>
          </div>
          <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn-ghost" onClick={() => navigate('/')}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Creating…' : 'Create Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
