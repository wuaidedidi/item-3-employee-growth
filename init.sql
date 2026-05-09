SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS employee_growth
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE employee_growth;

CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(50) UNIQUE,
  manager_user_id INT NULL,
  parent_id INT NULL,
  description TEXT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_departments_manager_user_id (manager_user_id),
  INDEX idx_departments_parent_id (parent_id),
  CONSTRAINT fk_departments_parent FOREIGN KEY (parent_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  email VARCHAR(128) UNIQUE,
  phone VARCHAR(32),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('SYSTEM_ADMIN','HR_ADMIN','DEPARTMENT_HEAD','EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE',
  status ENUM('ACTIVE','DISABLED') NOT NULL DEFAULT 'ACTIVE',
  avatar_url VARCHAR(255),
  department_id INT NULL,
  last_login_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_users_department_id (department_id),
  CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE departments
  ADD CONSTRAINT fk_departments_manager
  FOREIGN KEY (manager_user_id) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL UNIQUE,
  employee_no VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  department_id INT NOT NULL,
  position VARCHAR(100) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  hire_date DATETIME(3) NULL,
  growth_plan_status ENUM('PENDING_CONFIRMATION','CONFIRMED','RECEIVED','ARCHIVED') NOT NULL DEFAULT 'PENDING_CONFIRMATION',
  growth_plan TEXT NOT NULL,
  plan_confirmed_by_id INT NULL,
  plan_confirmed_at DATETIME(3) NULL,
  plan_received_at DATETIME(3) NULL,
  capability_tags JSON NULL,
  performance_summary TEXT NULL,
  training_hours INT NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_employees_department_id (department_id),
  INDEX idx_employees_plan_confirmed_by_id (plan_confirmed_by_id),
  CONSTRAINT fk_employees_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
  CONSTRAINT fk_employees_plan_confirmed_by FOREIGN KEY (plan_confirmed_by_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS performance_reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  reviewer_id INT NOT NULL,
  review_month VARCHAR(7) NOT NULL,
  score DOUBLE NOT NULL,
  dimension_scores JSON NULL,
  status ENUM('PENDING','COMPLETED') NOT NULL DEFAULT 'PENDING',
  suggestion TEXT NULL,
  review_date DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_performance_employee_id (employee_id),
  INDEX idx_performance_reviewer_id (reviewer_id),
  CONSTRAINT fk_performance_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_performance_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS training_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  title VARCHAR(120) NOT NULL,
  provider VARCHAR(120) NOT NULL,
  status ENUM('IN_PROGRESS','COMPLETED') NOT NULL DEFAULT 'IN_PROGRESS',
  score DOUBLE NULL,
  hours INT NOT NULL DEFAULT 0,
  completed_at DATETIME(3) NULL,
  result_summary TEXT NULL,
  certificate_no VARCHAR(80) NULL,
  created_by_id INT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_training_employee_id (employee_id),
  INDEX idx_training_created_by_id (created_by_id),
  CONSTRAINT fk_training_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_training_created_by FOREIGN KEY (created_by_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS promotion_candidates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL UNIQUE,
  department_id INT NOT NULL,
  status ENUM('OBSERVING','APPROVED','ARCHIVED') NOT NULL DEFAULT 'OBSERVING',
  observed_since DATETIME(3) NOT NULL,
  reviewed_by_id INT NULL,
  observation_reason TEXT NOT NULL,
  capability_tags JSON NULL,
  suggestion TEXT NULL,
  archived_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_candidates_department_id (department_id),
  INDEX idx_candidates_reviewed_by_id (reviewed_by_id),
  CONSTRAINT fk_candidates_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_candidates_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
  CONSTRAINT fk_candidates_reviewer FOREIGN KEY (reviewed_by_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS feedback_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  source_user_id INT NULL,
  type ENUM('POSITIVE','IMPROVEMENT') NOT NULL,
  content TEXT NOT NULL,
  follow_up_action TEXT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_feedback_employee_id (employee_id),
  INDEX idx_feedback_source_user_id (source_user_id),
  CONSTRAINT fk_feedback_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_feedback_source FOREIGN KEY (source_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS goal_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  assigned_by_id INT NULL,
  title VARCHAR(120) NOT NULL,
  category VARCHAR(50) NOT NULL,
  priority VARCHAR(20) NOT NULL,
  progress INT NOT NULL DEFAULT 0,
  status ENUM('NOT_STARTED','IN_PROGRESS','COMPLETED') NOT NULL DEFAULT 'NOT_STARTED',
  due_date DATETIME(3) NULL,
  completed_at DATETIME(3) NULL,
  description TEXT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_goal_employee_id (employee_id),
  INDEX idx_goal_assigned_by_id (assigned_by_id),
  CONSTRAINT fk_goal_employee FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_goal_assigned_by FOREIGN KEY (assigned_by_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS hr_audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  actor_user_id INT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id INT NULL,
  action VARCHAR(50) NOT NULL,
  before_snapshot JSON NULL,
  after_snapshot JSON NULL,
  message VARCHAR(255) NOT NULL,
  signature VARCHAR(128) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX idx_audit_entity (entity_type, entity_id),
  INDEX idx_audit_actor_user_id (actor_user_id),
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO departments (id, name, code, description) VALUES
  (1, '人力资源中心', 'HR', '负责员工成长档案、绩效周期和培训体系运营'),
  (2, '产品研发中心', 'RND', '负责核心产品研发、技术交付和工程质量'),
  (3, '客户成功部', 'CS', '负责重点客户运营、服务体验和续约增长'),
  (4, '运营管理部', 'OPS', '负责流程治理、数据运营和跨部门协同')
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);

INSERT INTO users (id, username, name, email, phone, password_hash, role, status, department_id) VALUES
  (1, 'admin', '系统管理员', 'admin@company.com', '13800000001', 'pbkdf2_sha512$120000$seed-hr-growth-salt$438e996ae9cef33210ee890e9f2eafe35b90f309006459e2a5a382979d8755b8ab212b81ac2932152c2b48940f3d1644c59b5f1e28e215246333035dee3368c2', 'SYSTEM_ADMIN', 'ACTIVE', NULL),
  (2, 'hr', 'HR 管理员', 'hr@company.com', '13800000002', 'pbkdf2_sha512$120000$seed-hr-growth-salt$438e996ae9cef33210ee890e9f2eafe35b90f309006459e2a5a382979d8755b8ab212b81ac2932152c2b48940f3d1644c59b5f1e28e215246333035dee3368c2', 'HR_ADMIN', 'ACTIVE', 1),
  (3, 'leader', '部门主管', 'leader@company.com', '13800000003', 'pbkdf2_sha512$120000$seed-hr-growth-salt$438e996ae9cef33210ee890e9f2eafe35b90f309006459e2a5a382979d8755b8ab212b81ac2932152c2b48940f3d1644c59b5f1e28e215246333035dee3368c2', 'DEPARTMENT_HEAD', 'ACTIVE', 2),
  (4, 'employee1', '普通员工', 'employee1@company.com', '13800000004', 'pbkdf2_sha512$120000$seed-hr-growth-salt$438e996ae9cef33210ee890e9f2eafe35b90f309006459e2a5a382979d8755b8ab212b81ac2932152c2b48940f3d1644c59b5f1e28e215246333035dee3368c2', 'EMPLOYEE', 'ACTIVE', 2),
  (5, 'employee2', '林沐', 'linmu@company.com', '13800000005', 'pbkdf2_sha512$120000$seed-hr-growth-salt$438e996ae9cef33210ee890e9f2eafe35b90f309006459e2a5a382979d8755b8ab212b81ac2932152c2b48940f3d1644c59b5f1e28e215246333035dee3368c2', 'EMPLOYEE', 'ACTIVE', 3)
ON DUPLICATE KEY UPDATE name = VALUES(name), role = VALUES(role), status = VALUES(status), department_id = VALUES(department_id);

UPDATE departments SET manager_user_id = 2 WHERE id = 1;
UPDATE departments SET manager_user_id = 3 WHERE id = 2;

INSERT INTO employees (id, user_id, employee_no, name, department_id, position, hire_date, growth_plan_status, growth_plan, plan_confirmed_by_id, plan_confirmed_at, plan_received_at, capability_tags, performance_summary, training_hours) VALUES
  (1, 2, 'EMP-0002', 'HR 管理员', 1, 'HRBP', '2022-03-10', 'CONFIRMED', '完善绩效校准机制，推动关键岗位能力模型落地。', 1, NOW(3), NULL, JSON_ARRAY('绩效运营','组织协同','人才盘点'), '具备较强组织推动力，需持续沉淀制度化方法。', 18),
  (2, 3, 'EMP-0003', '部门主管', 2, '研发主管', '2021-07-01', 'CONFIRMED', '提升跨团队技术管理能力，建立研发梯队培养机制。', 2, NOW(3), NULL, JSON_ARRAY('技术管理','目标拆解','团队辅导'), '部门目标达成稳定，团队培养意识增强。', 22),
  (3, 4, 'EMP-0004', '普通员工', 2, '高级前端工程师', '2023-05-18', 'RECEIVED', '强化复杂模块架构能力，承担前端体验优化专项。', 3, NOW(3), NOW(3), JSON_ARRAY('前端架构','用户体验','项目交付'), '核心项目交付质量稳定，具备晋升观察潜力。', 26),
  (4, 5, 'EMP-0005', '林沐', 3, '客户成功经理', '2022-11-21', 'PENDING_CONFIRMATION', '提升重点客户经营能力，沉淀可复用续约方案。', NULL, NULL, NULL, JSON_ARRAY('客户经营','沟通协同'), '客户满意度较高，需加强数据化复盘。', 12)
ON DUPLICATE KEY UPDATE position = VALUES(position), growth_plan = VALUES(growth_plan), capability_tags = VALUES(capability_tags);

INSERT INTO performance_reviews (employee_id, reviewer_id, review_month, score, dimension_scores, status, suggestion, review_date) VALUES
  (3, 3, '2026-04', 88, JSON_OBJECT('目标完成', 90, '协同沟通', 84, '专业成长', 90), 'COMPLETED', '继续承担体验专项，并加强方案沉淀。', '2026-04-28'),
  (2, 2, '2026-04', 91, JSON_OBJECT('目标完成', 92, '团队管理', 90, '人才培养', 88), 'COMPLETED', '继续推进研发梯队建设。', '2026-04-27'),
  (4, 2, '2026-05', 0, JSON_OBJECT('目标完成', 0, '客户经营', 0, '复盘质量', 0), 'PENDING', '待完成本周期评估。', NULL);

INSERT INTO training_records (employee_id, title, provider, status, score, hours, completed_at, result_summary, certificate_no, created_by_id) VALUES
  (3, '高绩效目标拆解工作坊', '企业内训学院', 'COMPLETED', 94, 8, '2026-04-12', '将目标拆解方法用于前端体验专项，提升计划可执行性。', 'TR-20260412-003', 2),
  (3, '复杂前端工程质量实践', '技术学院', 'COMPLETED', 91, 10, '2026-04-22', '补充工程质量治理方法，形成组件质量检查清单。', 'TR-20260422-003', 3),
  (4, '关键客户复盘训练营', '客户成功学院', 'IN_PROGRESS', NULL, 6, NULL, '课程进行中，计划形成续约复盘模板。', NULL, 2);

INSERT INTO promotion_candidates (employee_id, department_id, status, observed_since, reviewed_by_id, observation_reason, capability_tags, suggestion) VALUES
  (3, 2, 'OBSERVING', '2026-04-01', 3, '连续两个周期承担关键项目，技术方案和协同表现稳定。', JSON_ARRAY('项目牵引','技术影响力','体验优化'), '建议观察一个完整绩效周期后进入晋升评审。');

INSERT INTO feedback_logs (employee_id, source_user_id, type, content, follow_up_action) VALUES
  (3, 3, 'POSITIVE', '在体验专项中主动协调设计与后端团队，推动交付节奏稳定。', '纳入本周期绩效参考。'),
  (4, 2, 'IMPROVEMENT', '客户复盘材料缺少数据化支撑，需要补充关键指标。', '下次周会前提交标准化复盘模板。');

INSERT INTO goal_tasks (employee_id, assigned_by_id, title, category, priority, progress, status, due_date, description) VALUES
  (3, 3, '完成前端体验优化专项复盘', '成长计划', '高', 65, 'IN_PROGRESS', '2026-05-25', '输出体验问题库、组件治理清单和复盘报告。'),
  (4, 2, '沉淀重点客户续约复盘模板', '能力提升', '中', 30, 'IN_PROGRESS', '2026-05-30', '结合最近三家客户案例沉淀复用模板。');

INSERT INTO hr_audit_logs (actor_user_id, entity_type, entity_id, action, message, signature) VALUES
  (2, 'Employee', 3, 'CREATE', 'HR 完成员工成长档案建档', 'seed-audit-001'),
  (3, 'PerformanceReview', 1, 'CREATE', '部门主管完成周期绩效评分', 'seed-audit-002'),
  (2, 'TrainingRecord', 1, 'CREATE', '培训成果已沉淀为能力标签', 'seed-audit-003');

