import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEmployee, updateTask, deleteEmployee } from '../api';

const STATUS_CYCLE = { pending: 'in_progress', in_progress: 'completed', completed: 'pending', skipped: 'pending' };
const STATUS_ICON = { pending: '', in_progress: '⋯', completed: '✓', skipped: '—' };

function TaskCheck({ status, onClick }) {
  return (
    <div className={`task-check ${status}`} onClick={onClick} title={`Status: ${status} — click to advance`}>
      <span style={{ fontSize: '0.75rem', color: '#fff', fontWeight: 700 }}>{STATUS_ICON[status]}</span>
    </div>
  );
}

function NoteModal({ task, onClose, onSave }) {
  const [notes, setNotes] = useState(task.notes || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(task.id, { notes });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Notes — {task.name}</div>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={4}
          placeholder="Add notes or context…"
          style={{ resize: 'vertical' }}
        />
        <div className="modal-actions">
          <button className="btn-ghost btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn-primary btn-sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteTask, setNoteTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    getEmployee(id).then(setEmployee).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleTaskClick = async (task) => {
    const next = task._force ? task.status : STATUS_CYCLE[task.status];
    const updated = await updateTask(task.id, { status: next });
    setEmployee(prev => ({
      ...prev,
      status: updated.employee_status ?? prev.status,
      tasks: prev.tasks.map(t => t.id === task.id ? { ...t, ...updated } : t),
    }));
    // reload to get updated employee status from server
    load();
  };

  const handleNoteSave = async (taskId, data) => {
    await updateTask(taskId, data);
    load();
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${employee.name}? This cannot be undone.`)) return;
    setDeleting(true);
    await deleteEmployee(id);
    navigate('/');
  };

  if (loading) return <div style={{ padding: '2rem', color: 'var(--muted)' }}>Loading…</div>;
  if (!employee) return <div style={{ padding: '2rem', color: 'var(--muted)' }}>Employee not found.</div>;

  const tasks = employee.tasks || [];
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pct = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  // Group tasks by category
  const byCategory = tasks.reduce((acc, t) => {
    (acc[t.category] = acc[t.category] || []).push(t);
    return acc;
  }, {});

  const requiredDone = tasks.filter(t => t.required && t.status === 'completed').length;
  const requiredTotal = tasks.filter(t => t.required).length;

  return (
    <div style={{ maxWidth: 760 }}>
      <div className="detail-header">
        <div>
          <button className="btn-ghost btn-sm" onClick={() => navigate('/')} style={{ marginBottom: '0.5rem' }}>
            ← Back
          </button>
          <h1 className="page-title">{employee.name}</h1>
          <div className="detail-meta">
            {employee.role} · {employee.department}
            {employee.manager && <> · Manager: {employee.manager}</>}
            {' · '}Start: {employee.start_date}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span className={`badge badge-${employee.status}`}>{employee.status.replace('_', ' ')}</span>
          <button className="btn-danger btn-sm" onClick={handleDelete} disabled={deleting}>
            {deleting ? '…' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Progress summary */}
      <div className="card card-body" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span style={{ fontWeight: 600 }}>Overall Progress</span>
          <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
            {completed}/{tasks.length} tasks · {requiredDone}/{requiredTotal} required
          </span>
        </div>
        <div className="progress-bar-wrap" style={{ height: 12 }}>
          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.35rem', textAlign: 'right' }}>{pct}% complete</div>
      </div>

      {/* Checklist by category */}
      {Object.entries(byCategory).map(([category, catTasks]) => (
        <div key={category} className="card checklist-section">
          <div style={{ padding: '0.75rem 1rem 0' }}>
            <div className="section-title">{category}</div>
          </div>
          {catTasks.map(task => (
            <div key={task.id} className="task-row">
              <TaskCheck status={task.status} onClick={() => handleTaskClick(task)} />
              <div className="task-info">
                <div className={`task-name ${task.status === 'completed' ? 'done' : ''}`}>
                  {task.name}
                  {task.required ? <span style={{ color: 'var(--danger)', marginLeft: 4 }}>*</span> : null}
                </div>
                {task.description && <div className="task-desc">{task.description}</div>}
                {task.notes && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--primary)', marginTop: '0.2rem' }}>
                    Note: {task.notes}
                  </div>
                )}
                {task.completed_at && (
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                    Completed {new Date(task.completed_at).toLocaleDateString()}
                    {task.completed_by && ` by ${task.completed_by}`}
                  </div>
                )}
              </div>
              <div className="task-actions">
                <span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span>
                <button
                  className="btn-ghost btn-sm"
                  onClick={() => setNoteTask(task)}
                  title="Add/edit note"
                >
                  📝
                </button>
                {task.status !== 'skipped' && (
                  <button
                    className="btn-ghost btn-sm"
                    onClick={() => handleTaskClick({ ...task, status: 'skipped', _force: true })}
                    title="Mark as skipped"
                    style={{ color: 'var(--muted)' }}
                    disabled={task.status === 'completed'}
                  >
                    Skip
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}

      {noteTask && (
        <NoteModal
          task={noteTask}
          onClose={() => setNoteTask(null)}
          onSave={handleNoteSave}
        />
      )}

      <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--muted)' }}>
        * = required task · Click the checkbox to cycle status: pending → in progress → completed
      </div>
    </div>
  );
}
