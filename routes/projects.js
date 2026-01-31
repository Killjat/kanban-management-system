const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');
const { createProjectFromTemplate, getAvailableTemplates } = require('../utils/projectTemplates');

const router = express.Router();

// 获取所有项目
router.get('/', (req, res) => {
  const sql = `
    SELECT 
      p.*,
      COUNT(t.id) as task_count,
      SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as completed_tasks
    FROM projects p
    LEFT JOIN tasks t ON p.id = t.project_id
    WHERE p.status != 'archived'
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `;
  
  db.all(sql, (err, rows) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      const projects = rows.map(row => ({
        ...row,
        completion_rate: row.task_count > 0 ? (row.completed_tasks / row.task_count * 100).toFixed(1) : 0
      }));
      res.json({ success: true, data: projects });
    }
  });
});

// 获取单个项目详情
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  const sql = `
    SELECT 
      p.*,
      COUNT(t.id) as task_count,
      SUM(CASE WHEN t.status = 'todo' THEN 1 ELSE 0 END) as todo_count,
      SUM(CASE WHEN t.status = 'in-progress' THEN 1 ELSE 0 END) as in_progress_count,
      SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as done_count
    FROM projects p
    LEFT JOIN tasks t ON p.id = t.project_id
    WHERE p.id = ?
    GROUP BY p.id
  `;
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else if (!row) {
      res.status(404).json({ success: false, error: '项目不存在' });
    } else {
      const project = {
        ...row,
        completion_rate: row.task_count > 0 ? (row.done_count / row.task_count * 100).toFixed(1) : 0
      };
      res.json({ success: true, data: project });
    }
  });
});

// 创建新项目
router.post('/', (req, res) => {
  const { name, description, color = '#3b82f6' } = req.body;
  
  if (!name) {
    return res.status(400).json({ success: false, error: '项目名称不能为空' });
  }

  const id = uuidv4();
  const sql = `
    INSERT INTO projects (id, name, description, color)
    VALUES (?, ?, ?, ?)
  `;

  db.run(sql, [id, name, description, color], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ success: false, error: '项目名称已存在' });
      } else {
        res.status(500).json({ success: false, error: err.message });
      }
    } else {
      res.json({ 
        success: true, 
        data: { id, name, description, color, status: 'active' }
      });
    }
  });
});

// 更新项目
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, description, color, status } = req.body;
  
  let sql = 'UPDATE projects SET updated_at = CURRENT_TIMESTAMP';
  const params = [];
  
  if (name !== undefined) {
    sql += ', name = ?';
    params.push(name);
  }
  if (description !== undefined) {
    sql += ', description = ?';
    params.push(description);
  }
  if (color !== undefined) {
    sql += ', color = ?';
    params.push(color);
  }
  if (status !== undefined) {
    sql += ', status = ?';
    params.push(status);
  }
  
  sql += ' WHERE id = ?';
  params.push(id);

  db.run(sql, params, function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ success: false, error: '项目名称已存在' });
      } else {
        res.status(500).json({ success: false, error: err.message });
      }
    } else if (this.changes === 0) {
      res.status(404).json({ success: false, error: '项目不存在' });
    } else {
      res.json({ success: true, message: '项目更新成功' });
    }
  });
});

// 删除项目（软删除，归档）
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  // 检查是否为默认项目
  if (id === 'default-project') {
    return res.status(400).json({ success: false, error: '不能删除默认项目' });
  }
  
  db.run('UPDATE projects SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', ['archived', id], function(err) {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else if (this.changes === 0) {
      res.status(404).json({ success: false, error: '项目不存在' });
    } else {
      res.json({ success: true, message: '项目已归档' });
    }
  });
});

// 获取项目的任务
router.get('/:id/tasks', (req, res) => {
  const { id } = req.params;
  const { status, priority, assignee } = req.query;
  
  let sql = 'SELECT * FROM tasks WHERE project_id = ?';
  const params = [id];
  
  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }
  
  if (priority) {
    sql += ' AND priority = ?';
    params.push(priority);
  }
  
  if (assignee) {
    sql += ' AND assignee = ?';
    params.push(assignee);
  }
  
  sql += ' ORDER BY created_at DESC';
  
  db.all(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      res.json({ success: true, data: rows, total: rows.length });
    }
  });
});

// 获取项目统计
router.get('/:id/stats', (req, res) => {
  const { id } = req.params;
  
  const sql = `
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) as todo,
      SUM(CASE WHEN status = 'in-progress' THEN 1 ELSE 0 END) as inProgress,
      SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as done,
      COUNT(DISTINCT assignee) as assignees,
      AVG(CASE WHEN status = 'done' AND completed_at IS NOT NULL 
          THEN (julianday(completed_at) - julianday(created_at)) 
          ELSE NULL END) as avg_completion_days
    FROM tasks 
    WHERE project_id = ?
  `;
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      const completionRate = row.total > 0 ? (row.done / row.total * 100).toFixed(1) : 0;
      res.json({
        success: true,
        data: {
          total: row.total,
          todo: row.todo,
          inProgress: row.inProgress,
          done: row.done,
          completionRate: parseFloat(completionRate),
          assignees: row.assignees,
          avgCompletionDays: row.avg_completion_days ? parseFloat(row.avg_completion_days.toFixed(1)) : null
        }
      });
    }
  });
});

// 复制项目
router.post('/:id/duplicate', (req, res) => {
  const { id } = req.params;
  const { name, copyTasks = false } = req.body;
  
  if (!name) {
    return res.status(400).json({ success: false, error: '新项目名称不能为空' });
  }
  
  // 获取原项目信息
  db.get('SELECT * FROM projects WHERE id = ?', [id], (err, project) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    
    if (!project) {
      return res.status(404).json({ success: false, error: '原项目不存在' });
    }
    
    const newProjectId = uuidv4();
    
    // 创建新项目
    db.run(`
      INSERT INTO projects (id, name, description, color)
      VALUES (?, ?, ?, ?)
    `, [newProjectId, name, project.description, project.color], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ success: false, error: '项目名称已存在' });
        }
        return res.status(500).json({ success: false, error: err.message });
      }
      
      if (!copyTasks) {
        return res.json({ 
          success: true, 
          data: { id: newProjectId, name, description: project.description, color: project.color }
        });
      }
      
      // 复制任务
      db.all('SELECT * FROM tasks WHERE project_id = ?', [id], (err, tasks) => {
        if (err) {
          return res.status(500).json({ success: false, error: err.message });
        }
        
        if (tasks.length === 0) {
          return res.json({ 
            success: true, 
            data: { id: newProjectId, name, description: project.description, color: project.color }
          });
        }
        
        const stmt = db.prepare(`
          INSERT INTO tasks (id, title, description, status, priority, project_id, assignee, tags)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        tasks.forEach(task => {
          const newTaskId = uuidv4();
          stmt.run([
            newTaskId, 
            task.title, 
            task.description, 
            'todo', // 重置状态为待办
            task.priority, 
            newProjectId, 
            task.assignee, 
            task.tags
          ]);
        });
        
        stmt.finalize((err) => {
          if (err) {
            return res.status(500).json({ success: false, error: err.message });
          }
          
          res.json({ 
            success: true, 
            data: { 
              id: newProjectId, 
              name, 
              description: project.description, 
              color: project.color,
              copiedTasks: tasks.length
            }
          });
        });
      });
    });
  });
});

// 获取项目模板
router.get('/templates', (req, res) => {
  try {
    const templates = getAvailableTemplates();
    res.json({ success: true, data: templates });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 从模板创建项目
router.post('/from-template', (req, res) => {
  const { templateId, name, description } = req.body;
  
  if (!templateId) {
    return res.status(400).json({ success: false, error: '必须指定模板ID' });
  }
  
  if (!name) {
    return res.status(400).json({ success: false, error: '项目名称不能为空' });
  }

  try {
    const { project, tasks } = createProjectFromTemplate(templateId, name, description);
    
    // 创建项目
    db.run(`
      INSERT INTO projects (id, name, description, color, status)
      VALUES (?, ?, ?, ?, ?)
    `, [project.id, project.name, project.description, project.color, project.status], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ success: false, error: '项目名称已存在' });
        }
        return res.status(500).json({ success: false, error: err.message });
      }
      
      // 批量创建任务
      if (tasks.length > 0) {
        const stmt = db.prepare(`
          INSERT INTO tasks (id, title, description, status, priority, project_id, assignee, tags, requires_testing, test_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        tasks.forEach(task => {
          stmt.run([
            task.id, task.title, task.description, task.status, 
            task.priority, task.project_id, task.assignee, task.tags,
            task.requires_testing, task.test_status
          ]);
        });
        
        stmt.finalize((err) => {
          if (err) {
            return res.status(500).json({ success: false, error: err.message });
          }
          
          res.json({ 
            success: true, 
            data: { 
              project,
              tasksCreated: tasks.length
            }
          });
        });
      } else {
        res.json({ 
          success: true, 
          data: { 
            project,
            tasksCreated: 0
          }
        });
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;