const express = require('express');
const router = express.Router();
const db = require('../database');

// PATCH /tasks/:id — update task status/notes
router.patch('/:id', (req, res) => {
  const { status, notes, completed_by } = req.body;
  const task = db.prepare('SELECT * FROM employee_tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const validStatuses = ['pending', 'in_progress', 'completed', 'skipped'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${validStatuses.join(', ')}` });
  }

  const newStatus = status ?? task.status;
  const completed_at = newStatus === 'completed' ? new Date().toISOString() : null;

  db.prepare(`
    UPDATE employee_tasks SET
      status = ?,
      notes = ?,
      completed_at = ?,
      completed_by = ?
    WHERE id = ?
  `).run(
    newStatus,
    notes ?? task.notes,
    completed_at ?? task.completed_at,
    completed_by ?? task.completed_by,
    req.params.id
  );

  // Auto-update employee overall status based on required tasks
  const empId = task.employee_id;
  const stats = db.prepare(`
    SELECT
      SUM(CASE WHEN ct.required = 1 THEN 1 ELSE 0 END) AS required_total,
      SUM(CASE WHEN ct.required = 1 AND et.status = 'completed' THEN 1 ELSE 0 END) AS required_done
    FROM employee_tasks et
    JOIN checklist_templates ct ON ct.id = et.template_id
    WHERE et.employee_id = ?
  `).get(empId);

  let empStatus = 'pending';
  if (stats.required_done > 0 && stats.required_done < stats.required_total) empStatus = 'in_progress';
  if (stats.required_done === stats.required_total) empStatus = 'completed';
  db.prepare('UPDATE employees SET status = ? WHERE id = ?').run(empStatus, empId);

  const updated = db.prepare(`
    SELECT et.*, ct.name, ct.description, ct.category, ct.required, ct.sort_order
    FROM employee_tasks et
    JOIN checklist_templates ct ON ct.id = et.template_id
    WHERE et.id = ?
  `).get(req.params.id);

  res.json(updated);
});

// GET /tasks/templates — list all checklist templates
router.get('/templates', (req, res) => {
  const templates = db.prepare('SELECT * FROM checklist_templates ORDER BY sort_order').all();
  res.json(templates);
});

module.exports = router;
