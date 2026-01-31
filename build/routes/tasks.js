const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');
const { recordTaskStatusChange } = require('../utils/taskHistory');

const router = express.Router();

// 获取所有任务
router.get('/', (req, res) => {
  const { project_id, status, priority, assignee, test_status } = req.query;
  
  let sql = `
    SELECT t.*, p.name as project_name, p.color as project_color 
    FROM tasks t 
    LEFT JOIN projects p ON t.project_id = p.id 
    WHERE 1=1
  `;
  const params = [];
  
  if (project_id) {
    sql += ' AND t.project_id = ?';
    params.push(project_id);
  }
  
  if (status) {
    sql += ' AND t.status = ?';
    params.push(status);
  }
  
  if (priority) {
    sql += ' AND t.priority = ?';
    params.push(priority);
  }
  
  if (assignee) {
    sql += ' AND t.assignee = ?';
    params.push(assignee);
  }
  
  if (test_status) {
    sql += ' AND t.test_status = ?';
    params.push(test_status);
  }
  
  sql += ' ORDER BY t.created_at DESC';
  
  db.all(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      res.json({ success: true, data: rows, total: rows.length });
    }
  });
});

// 创建新任务
router.post('/', (req, res) => {
  const { title, description, priority = 'medium', project_id, assignee, tags, requires_testing = true } = req.body;
  
  if (!title) {
    return res.status(400).json({ success: false, error: '任务标题不能为空' });
  }
  
  if (!project_id) {
    return res.status(400).json({ success: false, error: '必须指定项目' });
  }

  const id = uuidv4();
  const sql = `
    INSERT INTO tasks (id, title, description, priority, project_id, assignee, tags, requires_testing, test_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const testStatus = requires_testing ? 'pending' : 'passed';

  db.run(sql, [id, title, description, priority, project_id, assignee, tags, requires_testing, testStatus], function(err) {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      // 记录任务创建历史
      recordTaskStatusChange(id, null, 'todo', 'system').catch(console.error);
      
      res.json({ 
        success: true, 
        data: { id, title, description, priority, project_id, assignee, tags, requires_testing, test_status: testStatus, status: 'todo' }
      });
    }
  });
});

// 更新任务
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, status, priority, project_id, assignee, tags, requires_testing } = req.body;
  
  // 首先获取当前任务状态，用于记录历史
  db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, currentTask) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    
    if (!currentTask) {
      return res.status(404).json({ success: false, error: '任务不存在' });
    }
    
    // 检查状态变更的合法性
    if (status && status !== currentTask.status) {
      // 如果任务需要测试且要变更为完成状态，检查是否有通过的测试报告
      if (status === 'done' && currentTask.requires_testing && currentTask.test_status !== 'passed') {
        return res.status(400).json({ 
          success: false, 
          error: '此任务需要通过测试才能标记为完成，请先提交测试报告' 
        });
      }
      
      // 如果从完成状态改为其他状态，重置测试状态
      if (currentTask.status === 'done' && status !== 'done' && currentTask.requires_testing) {
        // 将在下面的SQL中处理
      }
    }
    
    let sql = 'UPDATE tasks SET updated_at = CURRENT_TIMESTAMP';
    const params = [];
    
    if (title !== undefined) {
      sql += ', title = ?';
      params.push(title);
    }
    if (description !== undefined) {
      sql += ', description = ?';
      params.push(description);
    }
    if (status !== undefined) {
      sql += ', status = ?';
      params.push(status);
      
      // 如果状态变为完成，记录完成时间
      if (status === 'done') {
        sql += ', completed_at = CURRENT_TIMESTAMP';
      } else if (currentTask.status === 'done' && status !== 'done') {
        // 如果从完成状态改为其他状态，清除完成时间并重置测试状态
        sql += ', completed_at = NULL';
        if (currentTask.requires_testing) {
          sql += ', test_status = ?';
          params.push('pending');
        }
      }
    }
    if (priority !== undefined) {
      sql += ', priority = ?';
      params.push(priority);
    }
    if (project_id !== undefined) {
      sql += ', project_id = ?';
      params.push(project_id);
    }
    if (assignee !== undefined) {
      sql += ', assignee = ?';
      params.push(assignee);
    }
    if (tags !== undefined) {
      sql += ', tags = ?';
      params.push(tags);
    }
    if (requires_testing !== undefined) {
      sql += ', requires_testing = ?';
      params.push(requires_testing);
      
      // 如果改为不需要测试，自动设置测试状态为通过
      if (!requires_testing) {
        sql += ', test_status = ?';
        params.push('passed');
      }
    }
    
    sql += ' WHERE id = ?';
    params.push(id);

    db.run(sql, params, function(err) {
      if (err) {
        res.status(500).json({ success: false, error: err.message });
      } else if (this.changes === 0) {
        res.status(404).json({ success: false, error: '任务不存在' });
      } else {
        // 记录状态变更历史
        if (status !== undefined && status !== currentTask.status) {
          recordTaskStatusChange(id, currentTask.status, status, 'user').catch(console.error);
        }
        
        res.json({ success: true, message: '任务更新成功' });
      }
    });
  });
});

// 删除任务
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM tasks WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else if (this.changes === 0) {
      res.status(404).json({ success: false, error: '任务不存在' });
    } else {
      res.json({ success: true, message: '任务删除成功' });
    }
  });
});

// 获取任务统计
router.get('/stats', (req, res) => {
  const { project_id } = req.query;
  
  let sql = `
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) as todo,
      SUM(CASE WHEN status = 'in-progress' THEN 1 ELSE 0 END) as inProgress,
      SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as done
    FROM tasks
  `;
  const params = [];
  
  if (project_id) {
    sql += ' WHERE project_id = ?';
    params.push(project_id);
  }
  
  db.get(sql, params, (err, row) => {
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
          completionRate: parseFloat(completionRate)
        }
      });
    }
  });
});

// 获取任务历史
router.get('/:id/history', (req, res) => {
  const { id } = req.params;
  
  const sql = `
    SELECT * FROM task_history 
    WHERE task_id = ? 
    ORDER BY changed_at DESC
  `;
  
  db.all(sql, [id], (err, rows) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      res.json({ success: true, data: rows });
    }
  });
});

module.exports = router;