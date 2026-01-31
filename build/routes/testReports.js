const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');
const { recordTaskStatusChange } = require('../utils/taskHistory');

const router = express.Router();

// 获取任务的测试报告
router.get('/task/:taskId', (req, res) => {
  const { taskId } = req.params;
  
  const sql = `
    SELECT tr.*, t.title as task_title 
    FROM test_reports tr
    JOIN tasks t ON tr.task_id = t.id
    WHERE tr.task_id = ?
    ORDER BY tr.created_at DESC
  `;
  
  db.all(sql, [taskId], (err, rows) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      res.json({ success: true, data: rows });
    }
  });
});

// 提交测试报告
router.post('/', (req, res) => {
  const { 
    task_id, 
    tester_name, 
    test_result, 
    test_description, 
    test_steps, 
    issues_found, 
    screenshots 
  } = req.body;
  
  if (!task_id || !tester_name || !test_result) {
    return res.status(400).json({ 
      success: false, 
      error: '任务ID、测试人员和测试结果不能为空' 
    });
  }

  // 首先检查任务是否存在且状态为in-progress
  db.get('SELECT * FROM tasks WHERE id = ?', [task_id], (err, task) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    
    if (!task) {
      return res.status(404).json({ success: false, error: '任务不存在' });
    }
    
    if (task.status !== 'in-progress') {
      return res.status(400).json({ 
        success: false, 
        error: '只有进行中的任务才能提交测试报告' 
      });
    }

    const reportId = uuidv4();
    const sql = `
      INSERT INTO test_reports (id, task_id, tester_name, test_result, test_description, test_steps, issues_found, screenshots)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(sql, [reportId, task_id, tester_name, test_result, test_description, test_steps, issues_found, screenshots], function(err) {
      if (err) {
        res.status(500).json({ success: false, error: err.message });
      } else {
        // 更新任务的测试状态
        let newTaskStatus = task.status;
        let newTestStatus = test_result;
        
        // 如果测试通过，自动将任务标记为完成
        if (test_result === 'passed') {
          newTaskStatus = 'done';
          newTestStatus = 'passed';
        } else if (test_result === 'failed') {
          // 测试失败，任务回到待办状态
          newTaskStatus = 'todo';
          newTestStatus = 'failed';
        }
        
        // 更新任务状态和测试状态
        const updateSql = `
          UPDATE tasks 
          SET status = ?, test_status = ?, updated_at = CURRENT_TIMESTAMP
          ${newTaskStatus === 'done' ? ', completed_at = CURRENT_TIMESTAMP' : ''}
          WHERE id = ?
        `;
        
        db.run(updateSql, [newTaskStatus, newTestStatus, task_id], function(updateErr) {
          if (updateErr) {
            return res.status(500).json({ success: false, error: updateErr.message });
          }
          
          // 记录任务状态变更历史
          if (newTaskStatus !== task.status) {
            recordTaskStatusChange(task_id, task.status, newTaskStatus, tester_name).catch(console.error);
          }
          
          res.json({ 
            success: true, 
            data: { 
              id: reportId, 
              task_id, 
              tester_name, 
              test_result,
              task_status_updated: newTaskStatus !== task.status,
              new_task_status: newTaskStatus
            }
          });
        });
      }
    });
  });
});

// 获取单个测试报告详情
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  const sql = `
    SELECT tr.*, t.title as task_title, t.description as task_description
    FROM test_reports tr
    JOIN tasks t ON tr.task_id = t.id
    WHERE tr.id = ?
  `;
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else if (!row) {
      res.status(404).json({ success: false, error: '测试报告不存在' });
    } else {
      res.json({ success: true, data: row });
    }
  });
});

// 更新测试报告
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { test_result, test_description, test_steps, issues_found, screenshots } = req.body;
  
  let sql = 'UPDATE test_reports SET';
  const params = [];
  const updates = [];
  
  if (test_result !== undefined) {
    updates.push(' test_result = ?');
    params.push(test_result);
  }
  if (test_description !== undefined) {
    updates.push(' test_description = ?');
    params.push(test_description);
  }
  if (test_steps !== undefined) {
    updates.push(' test_steps = ?');
    params.push(test_steps);
  }
  if (issues_found !== undefined) {
    updates.push(' issues_found = ?');
    params.push(issues_found);
  }
  if (screenshots !== undefined) {
    updates.push(' screenshots = ?');
    params.push(screenshots);
  }
  
  if (updates.length === 0) {
    return res.status(400).json({ success: false, error: '没有提供要更新的字段' });
  }
  
  sql += updates.join(',') + ' WHERE id = ?';
  params.push(id);

  db.run(sql, params, function(err) {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else if (this.changes === 0) {
      res.status(404).json({ success: false, error: '测试报告不存在' });
    } else {
      res.json({ success: true, message: '测试报告更新成功' });
    }
  });
});

// 删除测试报告
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM test_reports WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else if (this.changes === 0) {
      res.status(404).json({ success: false, error: '测试报告不存在' });
    } else {
      res.json({ success: true, message: '测试报告删除成功' });
    }
  });
});

// 获取项目的所有测试报告统计
router.get('/project/:projectId/stats', (req, res) => {
  const { projectId } = req.params;
  
  const sql = `
    SELECT 
      COUNT(*) as total_reports,
      SUM(CASE WHEN tr.test_result = 'passed' THEN 1 ELSE 0 END) as passed_reports,
      SUM(CASE WHEN tr.test_result = 'failed' THEN 1 ELSE 0 END) as failed_reports,
      SUM(CASE WHEN tr.test_result = 'partial' THEN 1 ELSE 0 END) as partial_reports,
      COUNT(DISTINCT tr.tester_name) as unique_testers,
      COUNT(DISTINCT tr.task_id) as tested_tasks
    FROM test_reports tr
    JOIN tasks t ON tr.task_id = t.id
    WHERE t.project_id = ?
  `;
  
  db.get(sql, [projectId], (err, row) => {
    if (err) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      const passRate = row.total_reports > 0 ? 
        (row.passed_reports / row.total_reports * 100).toFixed(1) : 0;
      
      res.json({
        success: true,
        data: {
          ...row,
          pass_rate: parseFloat(passRate)
        }
      });
    }
  });
});

module.exports = router;