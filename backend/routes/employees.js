const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /employees — list all with progress summary
router.get('/', (req, res) => {
  const employees = db.prepare(`
    SELECT e.*,
      COUNT(et.id) AS total_tasks,
      SUM(CASE WHEN et.status = 'completed' THEN 1 ELSE 0 END) AS completed_tasks
    FROM employees e
    LEFT JOIN employee_tasks et ON et.employee_id = e.id
    GROUP BY e.id
    ORDER BY e.created_at DESC
  `).all();
  res.json(employees);
});

// GET /employees/:id — single employee with full task list
router.get('/:id', (req, res) => {
  const employee = db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id);
  if (!employee) return res.status(404).json({ error: 'Employee not found' });

  const tasks = db.prepare(`
    SELECT et.*, ct.name, ct.description, ct.category, ct.required, ct.sort_order
    FROM employee_tasks et
    JOIN checklist_templates ct ON ct.id = et.template_id
    WHERE et.employee_id = ?
    ORDER BY ct.sort_order
  `).all(req.params.id);

  res.json({ ...employee, tasks });
});

// POST /employees — create employee and auto-create task rows
router.post('/', (req, res) => {
  const { name, email, department, role, start_date, manager } = req.body;
  if (!name || !email || !department || !role || !start_date) {
    return res.status(400).json({ error: 'name, email, department, role, start_date are required' });
  }

  const create = db.transaction(() => {
    const result = db.prepare(
      'INSERT INTO employees (name, email, department, role, start_date, manager) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(name, email, department, role, start_date, manager || null);

    const employeeId = result.lastInsertRowid;
    const templates = db.prepare('SELECT id FROM checklist_templates').all();
    const insertTask = db.prepare(
      'INSERT INTO employee_tasks (employee_id, template_id) VALUES (?, ?)'
    );
    templates.forEach((t) => insertTask.run(employeeId, t.id));

    return db.prepare('SELECT * FROM employees WHERE id = ?').get(employeeId);
  });

  try {
    const employee = create();
    res.status(201).json(employee);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Email already exists' });
    }
    throw err;
  }
});

// PATCH /employees/:id — update status or fields
router.patch('/:id', (req, res) => {
  const { name, department, role, start_date, manager, status } = req.body;
  const emp = db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id);
  if (!emp) return res.status(404).json({ error: 'Employee not found' });

  db.prepare(`
    UPDATE employees SET
      name = ?, department = ?, role = ?, start_date = ?, manager = ?, status = ?
    WHERE id = ?
  `).run(
    name ?? emp.name,
    department ?? emp.department,
    role ?? emp.role,
    start_date ?? emp.start_date,
    manager ?? emp.manager,
    status ?? emp.status,
    req.params.id
  );

  res.json(db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id));
});

// DELETE /employees/:id
router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM employees WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Employee not found' });
  res.status(204).end();
});

module.exports = router;
