const db = require('./db');

// 数据库迁移脚本
const migrations = [
  {
    version: 1,
    name: 'add_projects_table',
    up: () => {
      return new Promise((resolve, reject) => {
        db.run(`
          CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL UNIQUE,
            description TEXT,
            color TEXT DEFAULT '#3b82f6',
            status TEXT CHECK(status IN ('active', 'archived', 'completed')) DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }
  },
  {
    version: 2,
    name: 'add_project_id_to_tasks',
    up: () => {
      return new Promise((resolve, reject) => {
        // 首先添加project_id列
        db.run(`ALTER TABLE tasks ADD COLUMN project_id TEXT`, (err) => {
          if (err && !err.message.includes('duplicate column')) {
            reject(err);
            return;
          }
          
          // 创建默认项目
          const defaultProjectId = 'default-project';
          db.run(`
            INSERT OR IGNORE INTO projects (id, name, description, color)
            VALUES (?, ?, ?, ?)
          `, [defaultProjectId, '默认项目', '系统默认项目', '#6b7280'], (err) => {
            if (err) {
              reject(err);
              return;
            }
            
            // 将现有任务分配给默认项目
            db.run(`
              UPDATE tasks SET project_id = ? WHERE project_id IS NULL
            `, [defaultProjectId], (err) => {
              if (err) reject(err);
              else resolve();
            });
          });
        });
      });
    }
  },
  {
    version: 3,
    name: 'add_project_members_table',
    up: () => {
      return new Promise((resolve, reject) => {
        db.run(`
          CREATE TABLE IF NOT EXISTS project_members (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            user_name TEXT NOT NULL,
            role TEXT CHECK(role IN ('owner', 'admin', 'member')) DEFAULT 'member',
            joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
            UNIQUE(project_id, user_name)
          )
        `, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }
  },
  {
    version: 4,
    name: 'add_assignee_to_tasks',
    up: () => {
      return new Promise((resolve, reject) => {
        db.run(`ALTER TABLE tasks ADD COLUMN assignee TEXT`, (err) => {
          if (err && !err.message.includes('duplicate column')) {
            reject(err);
          } else {
            resolve();
          }
        });
      });
    }
  },
  {
    version: 5,
    name: 'add_tags_to_tasks',
    up: () => {
      return new Promise((resolve, reject) => {
        db.run(`ALTER TABLE tasks ADD COLUMN tags TEXT`, (err) => {
          if (err && !err.message.includes('duplicate column')) {
            reject(err);
          } else {
            resolve();
          }
        });
      });
    }
  },
  {
    version: 6,
    name: 'add_test_reports_table',
    up: () => {
      return new Promise((resolve, reject) => {
        db.run(`
          CREATE TABLE IF NOT EXISTS test_reports (
            id TEXT PRIMARY KEY,
            task_id TEXT NOT NULL,
            tester_name TEXT NOT NULL,
            test_result TEXT CHECK(test_result IN ('passed', 'failed', 'partial')) NOT NULL,
            test_description TEXT,
            test_steps TEXT,
            issues_found TEXT,
            screenshots TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE
          )
        `, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }
  },
  {
    version: 7,
    name: 'add_test_status_to_tasks',
    up: () => {
      return new Promise((resolve, reject) => {
        db.run(`ALTER TABLE tasks ADD COLUMN test_status TEXT CHECK(test_status IN ('pending', 'testing', 'passed', 'failed')) DEFAULT 'pending'`, (err) => {
          if (err && !err.message.includes('duplicate column')) {
            reject(err);
          } else {
            resolve();
          }
        });
      });
    }
  },
  {
    version: 8,
    name: 'add_requires_testing_to_tasks',
    up: () => {
      return new Promise((resolve, reject) => {
        db.run(`ALTER TABLE tasks ADD COLUMN requires_testing BOOLEAN DEFAULT 1`, (err) => {
          if (err && !err.message.includes('duplicate column')) {
            reject(err);
          } else {
            resolve();
          }
        });
      });
    }
  }
];

// 获取当前数据库版本
function getCurrentVersion() {
  return new Promise((resolve, reject) => {
    db.run(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        reject(err);
        return;
      }
      
      db.get('SELECT MAX(version) as version FROM schema_migrations', (err, row) => {
        if (err) reject(err);
        else resolve(row?.version || 0);
      });
    });
  });
}

// 记录迁移版本
function recordMigration(version) {
  return new Promise((resolve, reject) => {
    db.run('INSERT INTO schema_migrations (version) VALUES (?)', [version], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

// 运行迁移
async function runMigrations() {
  try {
    const currentVersion = await getCurrentVersion();
    console.log(`当前数据库版本: ${currentVersion}`);
    
    const pendingMigrations = migrations.filter(m => m.version > currentVersion);
    
    if (pendingMigrations.length === 0) {
      console.log('数据库已是最新版本');
      return;
    }
    
    console.log(`需要运行 ${pendingMigrations.length} 个迁移`);
    
    for (const migration of pendingMigrations) {
      console.log(`运行迁移: ${migration.name} (版本 ${migration.version})`);
      await migration.up();
      await recordMigration(migration.version);
      console.log(`✅ 迁移 ${migration.name} 完成`);
    }
    
    console.log('所有迁移完成');
  } catch (error) {
    console.error('迁移失败:', error);
    throw error;
  }
}

module.exports = {
  runMigrations,
  migrations
};