const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'onboarding.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    department TEXT NOT NULL,
    role TEXT NOT NULL,
    start_date TEXT NOT NULL,
    manager TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS checklist_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    required INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS employee_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    template_id INTEGER NOT NULL REFERENCES checklist_templates(id),
    status TEXT NOT NULL DEFAULT 'pending',
    notes TEXT,
    completed_at TEXT,
    completed_by TEXT,
    UNIQUE(employee_id, template_id)
  );
`);

// Seed default IT checklist templates if empty
const count = db.prepare('SELECT COUNT(*) as c FROM checklist_templates').get();
if (count.c === 0) {
  const insert = db.prepare(
    'INSERT INTO checklist_templates (name, description, category, required, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  const seedData = [
    // Account Setup
    ['Create corporate email', 'Provision @company.com Google Workspace account', 'Account Setup', 1, 1],
    ['Set up Slack account', 'Add to company Slack workspace and relevant channels', 'Account Setup', 1, 2],
    ['Create AD/LDAP account', 'Active Directory or LDAP account provisioning', 'Account Setup', 1, 3],
    ['Enable MFA', 'Set up multi-factor authentication on all accounts', 'Account Setup', 1, 4],
    // Device & Access
    ['Issue laptop/hardware', 'Provision and ship/hand off laptop with required software', 'Device & Access', 1, 5],
    ['VPN access', 'Configure and test VPN credentials', 'Device & Access', 1, 6],
    ['Badge / physical access', 'Issue building access badge and program required zones', 'Device & Access', 1, 7],
    // Software
    ['GitHub / GitLab access', 'Add to org and relevant repos', 'Software', 1, 8],
    ['Jira / project tool access', 'Provision Jira or Linear account and add to projects', 'Software', 1, 9],
    ['Confluence / Wiki access', 'Provision wiki account and grant space permissions', 'Software', 0, 10],
    ['Cloud console access', 'AWS/GCP/Azure IAM user with least-privilege role', 'Software', 0, 11],
    // HR & Compliance
    ['HR system enrollment', 'Complete profile in HRIS (BambooHR, Workday, etc.)', 'HR & Compliance', 1, 12],
    ['Security training', 'Complete mandatory security awareness training', 'HR & Compliance', 1, 13],
    ['Sign acceptable-use policy', 'Employee acknowledges and signs AUP', 'HR & Compliance', 1, 14],
    // Orientation
    ['Welcome meeting scheduled', 'Schedule 1:1 with manager and team intro', 'Orientation', 1, 15],
    ['IT orientation completed', 'Walk through tools and support contacts', 'Orientation', 0, 16],
  ];
  const insertMany = db.transaction((rows) => rows.forEach((r) => insert.run(...r)));
  insertMany(seedData);
}

module.exports = db;
