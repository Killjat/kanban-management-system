# 看板管理系统 API 使用指南

本文档详细介绍如何通过API接口调用看板管理系统的各项功能，适用于开发者集成、自动化脚本、第三方系统对接等场景。

## 📋 目录

- [基础信息](#基础信息)
- [认证方式](#认证方式)
- [项目管理API](#项目管理api)
- [任务管理API](#任务管理api)
- [测试报告API](#测试报告api)
- [系统监控API](#系统监控api)
- [使用示例](#使用示例)
- [错误处理](#错误处理)
- [最佳实践](#最佳实践)

## 🌐 基础信息

### API基础URL
```
http://localhost:3002/api
# 或局域网访问
http://[服务器IP]:3002/api
```

### 请求格式
- **Content-Type**: `application/json`
- **字符编码**: UTF-8
- **HTTP方法**: GET, POST, PUT, DELETE

### 响应格式
所有API响应都遵循统一格式：
```json
{
  "success": true,
  "data": {},
  "message": "操作成功",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🔐 认证方式

当前版本为内部系统，暂无认证机制。在生产环境中建议添加以下认证方式：
- API Key认证
- JWT Token认证
- IP白名单限制

## 📁 项目管理API

### 1. 获取所有项目

**请求**
```http
GET /api/projects
```

**响应**
```json
{
  "success": true,
  "data": [
    {
      "id": "project-1",
      "name": "Web开发项目",
      "description": "公司官网重构项目",
      "color": "#3498db",
      "status": "active",
      "task_count": 8,
      "completed_tasks": 3,
      "completion_rate": "37.5",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 2. 创建新项目

**请求**
```http
POST /api/projects
Content-Type: application/json

{
  "name": "移动应用开发",
  "description": "iOS和Android应用开发项目",
  "color": "#e74c3c"
}
```

**响应**
```json
{
  "success": true,
  "data": {
    "id": "project-2",
    "name": "移动应用开发",
    "description": "iOS和Android应用开发项目",
    "color": "#e74c3c",
    "status": "active"
  }
}
```

### 3. 获取项目详情

**请求**
```http
GET /api/projects/{project_id}
```

**响应**
```json
{
  "success": true,
  "data": {
    "id": "project-1",
    "name": "Web开发项目",
    "description": "公司官网重构项目",
    "color": "#3498db",
    "status": "active",
    "task_count": 8,
    "todo_count": 3,
    "in_progress_count": 2,
    "done_count": 3,
    "completion_rate": "37.5",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### 4. 更新项目

**请求**
```http
PUT /api/projects/{project_id}
Content-Type: application/json

{
  "name": "Web开发项目 v2.0",
  "description": "公司官网重构项目 - 第二版",
  "status": "active"
}
```

### 5. 归档项目

**请求**
```http
DELETE /api/projects/{project_id}
```

### 6. 获取项目统计

**请求**
```http
GET /api/projects/{project_id}/stats
```

**响应**
```json
{
  "success": true,
  "data": {
    "total": 8,
    "todo": 3,
    "inProgress": 2,
    "done": 3,
    "completionRate": 37.5,
    "assignees": 4,
    "avgCompletionDays": 5.2
  }
}
```

### 7. 获取项目任务

**请求**
```http
GET /api/projects/{project_id}/tasks?status=todo&priority=high
```

**查询参数**
- `status`: 任务状态 (todo, in-progress, done)
- `priority`: 优先级 (low, medium, high)
- `assignee`: 负责人

### 8. 复制项目

**请求**
```http
POST /api/projects/{project_id}/duplicate
Content-Type: application/json

{
  "name": "Web开发项目副本",
  "copyTasks": true
}
```

### 9. 获取项目模板

**请求**
```http
GET /api/projects/templates
```

**响应**
```json
{
  "success": true,
  "data": [
    {
      "id": "web-development",
      "name": "Web开发项目",
      "description": "前端和后端开发项目模板",
      "color": "#3498db",
      "taskCount": 8
    }
  ]
}
```

### 10. 从模板创建项目

**请求**
```http
POST /api/projects/from-template
Content-Type: application/json

{
  "templateId": "web-development",
  "name": "新的Web项目",
  "description": "基于模板创建的项目"
}
```

## 📝 任务管理API

### 1. 获取所有任务

**请求**
```http
GET /api/tasks?project_id=project-1&status=todo&priority=high
```

**查询参数**
- `project_id`: 项目ID
- `status`: 任务状态
- `priority`: 优先级
- `assignee`: 负责人
- `test_status`: 测试状态

**响应**
```json
{
  "success": true,
  "data": [
    {
      "id": "task-1",
      "title": "设计数据库结构",
      "description": "设计用户、项目、任务相关表结构",
      "status": "todo",
      "priority": "high",
      "project_id": "project-1",
      "project_name": "Web开发项目",
      "project_color": "#3498db",
      "assignee": "张三",
      "tags": "database,design",
      "requires_testing": true,
      "test_status": "pending",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z",
      "completed_at": null
    }
  ],
  "total": 1
}
```

### 2. 创建新任务

**请求**
```http
POST /api/tasks
Content-Type: application/json

{
  "title": "实现用户登录功能",
  "description": "开发用户登录、注册、密码重置功能",
  "priority": "high",
  "project_id": "project-1",
  "assignee": "李四",
  "tags": "backend,auth,security",
  "requires_testing": true
}
```

**响应**
```json
{
  "success": true,
  "data": {
    "id": "task-2",
    "title": "实现用户登录功能",
    "description": "开发用户登录、注册、密码重置功能",
    "priority": "high",
    "project_id": "project-1",
    "assignee": "李四",
    "tags": "backend,auth,security",
    "requires_testing": true,
    "test_status": "pending",
    "status": "todo"
  }
}
```

### 3. 更新任务

**请求**
```http
PUT /api/tasks/{task_id}
Content-Type: application/json

{
  "status": "in-progress",
  "assignee": "王五",
  "tags": "backend,auth,security,urgent"
}
```

**注意**: 如果任务需要测试且要标记为完成，必须先通过测试。

### 4. 删除任务

**请求**
```http
DELETE /api/tasks/{task_id}
```

### 5. 获取任务统计

**请求**
```http
GET /api/tasks/stats?project_id=project-1
```

**响应**
```json
{
  "success": true,
  "data": {
    "total": 8,
    "todo": 3,
    "inProgress": 2,
    "done": 3,
    "completionRate": 37.5
  }
}
```

### 6. 获取任务历史

**请求**
```http
GET /api/tasks/{task_id}/history
```

**响应**
```json
{
  "success": true,
  "data": [
    {
      "id": "history-1",
      "task_id": "task-1",
      "old_status": "todo",
      "new_status": "in-progress",
      "changed_by": "张三",
      "changed_at": "2024-01-01T10:00:00.000Z"
    }
  ]
}
```

## 🧪 测试报告API

### 1. 提交测试报告

**请求**
```http
POST /api/test-reports
Content-Type: application/json

{
  "task_id": "task-1",
  "tester_name": "测试员小王",
  "test_result": "passed",
  "test_description": "功能测试完成，所有用例通过",
  "test_steps": "1. 测试用户注册\n2. 测试用户登录\n3. 测试密码重置",
  "issues_found": "",
  "screenshots": "https://example.com/screenshot.png"
}
```

**测试结果选项**
- `passed`: 测试通过
- `failed`: 测试失败
- `partial`: 部分通过

**响应**
```json
{
  "success": true,
  "data": {
    "id": "report-1",
    "task_id": "task-1",
    "tester_name": "测试员小王",
    "test_result": "passed",
    "task_status_updated": true,
    "new_task_status": "done"
  }
}
```

### 2. 获取任务的测试报告

**请求**
```http
GET /api/test-reports/task/{task_id}
```

**响应**
```json
{
  "success": true,
  "data": [
    {
      "id": "report-1",
      "task_id": "task-1",
      "task_title": "实现用户登录功能",
      "tester_name": "测试员小王",
      "test_result": "passed",
      "test_description": "功能测试完成，所有用例通过",
      "test_steps": "1. 测试用户注册\n2. 测试用户登录\n3. 测试密码重置",
      "issues_found": "",
      "screenshots": "https://example.com/screenshot.png",
      "created_at": "2024-01-01T15:00:00.000Z"
    }
  ]
}
```

### 3. 获取测试报告详情

**请求**
```http
GET /api/test-reports/{report_id}
```

### 4. 更新测试报告

**请求**
```http
PUT /api/test-reports/{report_id}
Content-Type: application/json

{
  "test_result": "failed",
  "issues_found": "发现登录页面在Safari浏览器下样式异常"
}
```

### 5. 删除测试报告

**请求**
```http
DELETE /api/test-reports/{report_id}
```

### 6. 获取项目测试统计

**请求**
```http
GET /api/test-reports/project/{project_id}/stats
```

**响应**
```json
{
  "success": true,
  "data": {
    "total_reports": 15,
    "passed_reports": 12,
    "failed_reports": 2,
    "partial_reports": 1,
    "unique_testers": 3,
    "tested_tasks": 10,
    "pass_rate": 80.0
  }
}
```

## 🔍 系统监控API

### 1. 健康检查

**请求**
```http
GET /api/health
```

**响应**
```json
{
  "status": "ok",
  "service": "kanban-management-system",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. IP检测

**请求**
```http
GET /api/ip/detect
```

**响应**
```json
{
  "success": true,
  "data": {
    "address": "192.168.1.100",
    "country": "中国",
    "region": "北京市",
    "city": "北京",
    "isp": "中国电信",
    "isProxy": false,
    "confidence": 0.9,
    "originalIP": "192.168.1.100",
    "isPrivateIP": true,
    "proxyDetection": {
      "isProxy": false,
      "proxyHeaders": [],
      "confidence": 0.1
    },
    "detectedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 3. 指定IP检测

**请求**
```http
POST /api/ip/detect
Content-Type: application/json

{
  "ip": "8.8.8.8"
}
```

## 💡 使用示例

### Python示例

```python
import requests
import json

# 基础配置
BASE_URL = "http://localhost:3002/api"
headers = {"Content-Type": "application/json"}

class KanbanAPI:
    def __init__(self, base_url=BASE_URL):
        self.base_url = base_url
        self.headers = headers
    
    def create_project(self, name, description, color="#3498db"):
        """创建新项目"""
        data = {
            "name": name,
            "description": description,
            "color": color
        }
        response = requests.post(
            f"{self.base_url}/projects",
            headers=self.headers,
            data=json.dumps(data)
        )
        return response.json()
    
    def create_task(self, project_id, title, description, priority="medium", assignee=None):
        """创建新任务"""
        data = {
            "title": title,
            "description": description,
            "priority": priority,
            "project_id": project_id,
            "assignee": assignee,
            "requires_testing": True
        }
        response = requests.post(
            f"{self.base_url}/tasks",
            headers=self.headers,
            data=json.dumps(data)
        )
        return response.json()
    
    def update_task_status(self, task_id, status):
        """更新任务状态"""
        data = {"status": status}
        response = requests.put(
            f"{self.base_url}/tasks/{task_id}",
            headers=self.headers,
            data=json.dumps(data)
        )
        return response.json()
    
    def submit_test_report(self, task_id, tester_name, test_result, description=""):
        """提交测试报告"""
        data = {
            "task_id": task_id,
            "tester_name": tester_name,
            "test_result": test_result,
            "test_description": description
        }
        response = requests.post(
            f"{self.base_url}/test-reports",
            headers=self.headers,
            data=json.dumps(data)
        )
        return response.json()
    
    def get_project_stats(self, project_id):
        """获取项目统计"""
        response = requests.get(f"{self.base_url}/projects/{project_id}/stats")
        return response.json()

# 使用示例
api = KanbanAPI()

# 创建项目
project = api.create_project("API测试项目", "通过API创建的测试项目")
project_id = project["data"]["id"]

# 创建任务
task = api.create_task(
    project_id, 
    "API集成测试", 
    "测试所有API接口功能", 
    "high", 
    "开发者"
)
task_id = task["data"]["id"]

# 更新任务状态
api.update_task_status(task_id, "in-progress")

# 提交测试报告
api.submit_test_report(task_id, "测试员", "passed", "API测试全部通过")

# 获取项目统计
stats = api.get_project_stats(project_id)
print(f"项目完成率: {stats['data']['completionRate']}%")
```

### JavaScript示例

```javascript
class KanbanAPI {
    constructor(baseUrl = 'http://localhost:3002/api') {
        this.baseUrl = baseUrl;
        this.headers = {
            'Content-Type': 'application/json'
        };
    }

    async request(method, endpoint, data = null) {
        const config = {
            method,
            headers: this.headers
        };
        
        if (data) {
            config.body = JSON.stringify(data);
        }
        
        const response = await fetch(`${this.baseUrl}${endpoint}`, config);
        return await response.json();
    }

    // 项目管理
    async createProject(name, description, color = '#3498db') {
        return await this.request('POST', '/projects', {
            name, description, color
        });
    }

    async getProjects() {
        return await this.request('GET', '/projects');
    }

    async getProject(projectId) {
        return await this.request('GET', `/projects/${projectId}`);
    }

    // 任务管理
    async createTask(projectId, title, description, priority = 'medium', assignee = null) {
        return await this.request('POST', '/tasks', {
            title,
            description,
            priority,
            project_id: projectId,
            assignee,
            requires_testing: true
        });
    }

    async updateTask(taskId, updates) {
        return await this.request('PUT', `/tasks/${taskId}`, updates);
    }

    async getTasks(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request('GET', `/tasks?${params}`);
    }

    // 测试报告
    async submitTestReport(taskId, testerName, testResult, description = '') {
        return await this.request('POST', '/test-reports', {
            task_id: taskId,
            tester_name: testerName,
            test_result: testResult,
            test_description: description
        });
    }

    async getTestReports(taskId) {
        return await this.request('GET', `/test-reports/task/${taskId}`);
    }
}

// 使用示例
const api = new KanbanAPI();

async function example() {
    try {
        // 创建项目
        const project = await api.createProject(
            'JavaScript项目',
            '前端开发项目'
        );
        console.log('项目创建成功:', project);

        // 创建任务
        const task = await api.createTask(
            project.data.id,
            '开发登录页面',
            '实现用户登录界面和逻辑',
            'high',
            '前端开发者'
        );
        console.log('任务创建成功:', task);

        // 更新任务状态
        await api.updateTask(task.data.id, { status: 'in-progress' });

        // 提交测试报告
        const report = await api.submitTestReport(
            task.data.id,
            '测试工程师',
            'passed',
            '登录功能测试通过'
        );
        console.log('测试报告提交成功:', report);

    } catch (error) {
        console.error('API调用失败:', error);
    }
}

example();
```

### cURL示例

```bash
# 创建项目
curl -X POST http://localhost:3002/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "cURL测试项目",
    "description": "通过cURL创建的项目",
    "color": "#e74c3c"
  }'

# 创建任务
curl -X POST http://localhost:3002/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "API文档编写",
    "description": "编写完整的API使用文档",
    "priority": "medium",
    "project_id": "project-1",
    "assignee": "技术文档员",
    "requires_testing": true
  }'

# 获取项目列表
curl -X GET http://localhost:3002/api/projects

# 更新任务状态
curl -X PUT http://localhost:3002/api/tasks/task-1 \
  -H "Content-Type: application/json" \
  -d '{"status": "in-progress"}'

# 提交测试报告
curl -X POST http://localhost:3002/api/test-reports \
  -H "Content-Type: application/json" \
  -d '{
    "task_id": "task-1",
    "tester_name": "质量保证工程师",
    "test_result": "passed",
    "test_description": "文档内容准确，格式规范"
  }'

# 健康检查
curl -X GET http://localhost:3002/api/health
```

## ❌ 错误处理

### 常见错误码

| HTTP状态码 | 错误类型 | 说明 |
|-----------|---------|------|
| 400 | Bad Request | 请求参数错误 |
| 404 | Not Found | 资源不存在 |
| 500 | Internal Server Error | 服务器内部错误 |

### 错误响应格式

```json
{
  "success": false,
  "error": "任务标题不能为空",
  "code": "VALIDATION_ERROR",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 错误处理示例

```python
def safe_api_call(func, *args, **kwargs):
    try:
        response = func(*args, **kwargs)
        if response.get('success'):
            return response['data']
        else:
            print(f"API错误: {response.get('error', '未知错误')}")
            return None
    except requests.exceptions.RequestException as e:
        print(f"网络错误: {e}")
        return None
    except Exception as e:
        print(f"其他错误: {e}")
        return None

# 使用示例
result = safe_api_call(api.create_project, "测试项目", "项目描述")
if result:
    print(f"项目创建成功，ID: {result['id']}")
```

## 🎯 最佳实践

### 1. 请求频率控制
```python
import time

class RateLimitedAPI(KanbanAPI):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.last_request = 0
        self.min_interval = 0.1  # 最小请求间隔100ms
    
    def request(self, *args, **kwargs):
        # 控制请求频率
        elapsed = time.time() - self.last_request
        if elapsed < self.min_interval:
            time.sleep(self.min_interval - elapsed)
        
        result = super().request(*args, **kwargs)
        self.last_request = time.time()
        return result
```

### 2. 批量操作
```python
def batch_create_tasks(api, project_id, tasks_data):
    """批量创建任务"""
    results = []
    for task_data in tasks_data:
        result = api.create_task(project_id, **task_data)
        results.append(result)
        time.sleep(0.1)  # 避免请求过于频繁
    return results
```

### 3. 错误重试机制
```python
import time
from functools import wraps

def retry(max_attempts=3, delay=1):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(max_attempts):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    if attempt == max_attempts - 1:
                        raise e
                    time.sleep(delay * (2 ** attempt))  # 指数退避
            return None
        return wrapper
    return decorator

@retry(max_attempts=3, delay=1)
def reliable_api_call(api_func, *args, **kwargs):
    return api_func(*args, **kwargs)
```

### 4. 数据验证
```python
def validate_task_data(title, project_id, priority='medium'):
    """验证任务数据"""
    if not title or len(title.strip()) == 0:
        raise ValueError("任务标题不能为空")
    
    if not project_id:
        raise ValueError("项目ID不能为空")
    
    if priority not in ['low', 'medium', 'high']:
        raise ValueError("优先级必须是 low, medium, high 之一")
    
    return True
```

### 5. 日志记录
```python
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class LoggedKanbanAPI(KanbanAPI):
    def request(self, method, endpoint, data=None):
        logger.info(f"API请求: {method} {endpoint}")
        if data:
            logger.debug(f"请求数据: {data}")
        
        try:
            result = super().request(method, endpoint, data)
            logger.info(f"API响应: {result.get('success', False)}")
            return result
        except Exception as e:
            logger.error(f"API请求失败: {e}")
            raise
```

## 📚 集成场景

### 1. CI/CD集成
```yaml
# GitHub Actions示例
- name: 创建发布任务
  run: |
    curl -X POST ${{ secrets.KANBAN_API_URL }}/api/tasks \
      -H "Content-Type: application/json" \
      -d '{
        "title": "发布版本 ${{ github.ref_name }}",
        "description": "自动创建的发布任务",
        "priority": "high",
        "project_id": "${{ secrets.PROJECT_ID }}",
        "assignee": "DevOps",
        "requires_testing": true
      }'
```

### 2. 监控告警集成
```python
def create_incident_task(alert_data):
    """根据监控告警创建紧急任务"""
    api = KanbanAPI()
    
    task_data = {
        "title": f"紧急故障: {alert_data['service']}",
        "description": f"告警详情: {alert_data['message']}",
        "priority": "high",
        "project_id": "ops-project-id",
        "assignee": "运维团队",
        "tags": "incident,urgent,ops",
        "requires_testing": False
    }
    
    return api.create_task(**task_data)
```

### 3. 第三方系统同步
```python
def sync_jira_to_kanban(jira_issue):
    """同步JIRA问题到看板系统"""
    api = KanbanAPI()
    
    # 映射JIRA优先级到看板优先级
    priority_map = {
        'Highest': 'high',
        'High': 'high',
        'Medium': 'medium',
        'Low': 'low',
        'Lowest': 'low'
    }
    
    task_data = {
        "title": jira_issue['summary'],
        "description": f"JIRA-{jira_issue['key']}: {jira_issue['description']}",
        "priority": priority_map.get(jira_issue['priority'], 'medium'),
        "project_id": "sync-project-id",
        "assignee": jira_issue['assignee'],
        "tags": f"jira,{jira_issue['key']}"
    }
    
    return api.create_task(**task_data)
```

## 🔧 开发工具

### Postman集合
可以导入以下Postman集合来快速测试API：

```json
{
  "info": {
    "name": "看板管理系统API",
    "description": "完整的API测试集合"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3002/api"
    }
  ],
  "item": [
    {
      "name": "项目管理",
      "item": [
        {
          "name": "获取所有项目",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/projects"
          }
        },
        {
          "name": "创建项目",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/projects",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "raw": "{\n  \"name\": \"测试项目\",\n  \"description\": \"API测试项目\",\n  \"color\": \"#3498db\"\n}"
            }
          }
        }
      ]
    }
  ]
}
```

### API测试脚本
```bash
#!/bin/bash
# api-test.sh - API功能测试脚本

BASE_URL="http://localhost:3002/api"

echo "🧪 开始API测试..."

# 测试健康检查
echo "1. 测试健康检查..."
curl -s "$BASE_URL/health" | jq .

# 创建测试项目
echo "2. 创建测试项目..."
PROJECT_RESPONSE=$(curl -s -X POST "$BASE_URL/projects" \
  -H "Content-Type: application/json" \
  -d '{"name":"API测试项目","description":"自动化测试项目","color":"#e74c3c"}')

PROJECT_ID=$(echo $PROJECT_RESPONSE | jq -r '.data.id')
echo "项目ID: $PROJECT_ID"

# 创建测试任务
echo "3. 创建测试任务..."
TASK_RESPONSE=$(curl -s -X POST "$BASE_URL/tasks" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"API测试任务\",\"description\":\"自动化测试任务\",\"priority\":\"high\",\"project_id\":\"$PROJECT_ID\",\"requires_testing\":true}")

TASK_ID=$(echo $TASK_RESPONSE | jq -r '.data.id')
echo "任务ID: $TASK_ID"

# 更新任务状态
echo "4. 更新任务状态..."
curl -s -X PUT "$BASE_URL/tasks/$TASK_ID" \
  -H "Content-Type: application/json" \
  -d '{"status":"in-progress"}' | jq .

# 提交测试报告
echo "5. 提交测试报告..."
curl -s -X POST "$BASE_URL/test-reports" \
  -H "Content-Type: application/json" \
  -d "{\"task_id\":\"$TASK_ID\",\"tester_name\":\"自动化测试\",\"test_result\":\"passed\",\"test_description\":\"API测试通过\"}" | jq .

echo "✅ API测试完成！"
```

## 📞 技术支持

如果在使用API过程中遇到问题：

1. **查看日志**: `pm2 logs kanban-lan`
2. **检查服务状态**: `curl http://localhost:3002/api/health`
3. **验证请求格式**: 确保Content-Type为application/json
4. **检查参数**: 参考本文档的参数说明
5. **联系开发团队**: 提供详细的错误信息和请求示例

---

*本文档持续更新中，如有疑问或建议，请联系开发团队。*