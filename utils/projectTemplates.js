// 项目模板工具
const { v4: uuidv4 } = require('uuid');

// 预定义的项目模板
const PROJECT_TEMPLATES = {
  'web-development': {
    name: 'Web开发项目',
    description: '前端和后端开发项目模板',
    color: '#3498db',
    defaultTasks: [
      {
        title: '需求分析',
        description: '收集和分析项目需求，制定开发计划',
        priority: 'high',
        tags: 'planning,analysis',
        requires_testing: false
      },
      {
        title: '技术选型',
        description: '选择合适的技术栈和开发工具',
        priority: 'high',
        tags: 'planning,tech-stack',
        requires_testing: false
      },
      {
        title: '数据库设计',
        description: '设计数据库结构和关系',
        priority: 'high',
        tags: 'database,design',
        requires_testing: true
      },
      {
        title: 'API设计',
        description: '设计RESTful API接口',
        priority: 'medium',
        tags: 'api,backend',
        requires_testing: true
      },
      {
        title: '前端界面开发',
        description: '开发用户界面和交互功能',
        priority: 'medium',
        tags: 'frontend,ui',
        requires_testing: true
      },
      {
        title: '后端逻辑开发',
        description: '实现业务逻辑和数据处理',
        priority: 'medium',
        tags: 'backend,logic',
        requires_testing: true
      },
      {
        title: '测试和调试',
        description: '进行功能测试和bug修复',
        priority: 'medium',
        tags: 'testing,debugging',
        requires_testing: true
      },
      {
        title: '部署上线',
        description: '配置生产环境并部署应用',
        priority: 'low',
        tags: 'deployment,production',
        requires_testing: true
      }
    ]
  },
  
  'mobile-app': {
    name: '移动应用开发',
    description: 'iOS/Android移动应用开发项目',
    color: '#e74c3c',
    defaultTasks: [
      {
        title: '产品原型设计',
        description: '设计应用原型和用户流程',
        priority: 'high',
        tags: 'design,prototype'
      },
      {
        title: 'UI/UX设计',
        description: '设计应用界面和用户体验',
        priority: 'high',
        tags: 'design,ui,ux'
      },
      {
        title: '开发环境搭建',
        description: '配置开发工具和环境',
        priority: 'high',
        tags: 'setup,environment'
      },
      {
        title: '核心功能开发',
        description: '开发应用的核心功能模块',
        priority: 'medium',
        tags: 'development,core'
      },
      {
        title: '数据存储实现',
        description: '实现本地数据存储和云端同步',
        priority: 'medium',
        tags: 'database,storage'
      },
      {
        title: '性能优化',
        description: '优化应用性能和用户体验',
        priority: 'medium',
        tags: 'optimization,performance'
      },
      {
        title: '测试和发布',
        description: '进行测试并发布到应用商店',
        priority: 'low',
        tags: 'testing,release'
      }
    ]
  },
  
  'data-analysis': {
    name: '数据分析项目',
    description: '数据科学和分析项目模板',
    color: '#2ecc71',
    defaultTasks: [
      {
        title: '数据收集',
        description: '收集和整理分析所需的数据',
        priority: 'high',
        tags: 'data,collection'
      },
      {
        title: '数据清洗',
        description: '清理和预处理原始数据',
        priority: 'high',
        tags: 'data,cleaning'
      },
      {
        title: '探索性数据分析',
        description: '进行初步的数据探索和可视化',
        priority: 'medium',
        tags: 'analysis,exploration'
      },
      {
        title: '特征工程',
        description: '提取和构造有用的特征',
        priority: 'medium',
        tags: 'features,engineering'
      },
      {
        title: '模型构建',
        description: '构建和训练机器学习模型',
        priority: 'medium',
        tags: 'modeling,ml'
      },
      {
        title: '模型评估',
        description: '评估模型性能和准确性',
        priority: 'medium',
        tags: 'evaluation,validation'
      },
      {
        title: '结果可视化',
        description: '创建图表和报告展示结果',
        priority: 'low',
        tags: 'visualization,reporting'
      }
    ]
  },
  
  'marketing-campaign': {
    name: '营销活动项目',
    description: '市场营销活动策划和执行',
    color: '#f39c12',
    defaultTasks: [
      {
        title: '市场调研',
        description: '分析目标市场和竞争对手',
        priority: 'high',
        tags: 'research,market'
      },
      {
        title: '活动策划',
        description: '制定营销活动策略和计划',
        priority: 'high',
        tags: 'planning,strategy'
      },
      {
        title: '内容创作',
        description: '创作营销素材和内容',
        priority: 'medium',
        tags: 'content,creative'
      },
      {
        title: '渠道准备',
        description: '准备和配置营销渠道',
        priority: 'medium',
        tags: 'channels,setup'
      },
      {
        title: '活动执行',
        description: '启动和执行营销活动',
        priority: 'medium',
        tags: 'execution,launch'
      },
      {
        title: '效果监控',
        description: '监控活动效果和数据',
        priority: 'medium',
        tags: 'monitoring,analytics'
      },
      {
        title: '结果分析',
        description: '分析活动结果和ROI',
        priority: 'low',
        tags: 'analysis,roi'
      }
    ]
  }
};

// 根据模板创建项目
function createProjectFromTemplate(templateId, projectName, projectDescription) {
  const template = PROJECT_TEMPLATES[templateId];
  if (!template) {
    throw new Error('模板不存在');
  }

  const project = {
    id: uuidv4(),
    name: projectName || template.name,
    description: projectDescription || template.description,
    color: template.color,
    status: 'active'
  };

  const tasks = template.defaultTasks.map(taskTemplate => ({
    id: uuidv4(),
    title: taskTemplate.title,
    description: taskTemplate.description,
    status: 'todo',
    priority: taskTemplate.priority,
    project_id: project.id,
    assignee: null,
    tags: taskTemplate.tags,
    requires_testing: taskTemplate.requires_testing !== undefined ? taskTemplate.requires_testing : true,
    test_status: taskTemplate.requires_testing !== false ? 'pending' : 'passed'
  }));

  return { project, tasks };
}

// 获取所有可用模板
function getAvailableTemplates() {
  return Object.keys(PROJECT_TEMPLATES).map(id => ({
    id,
    name: PROJECT_TEMPLATES[id].name,
    description: PROJECT_TEMPLATES[id].description,
    color: PROJECT_TEMPLATES[id].color,
    taskCount: PROJECT_TEMPLATES[id].defaultTasks.length
  }));
}

module.exports = {
  PROJECT_TEMPLATES,
  createProjectFromTemplate,
  getAvailableTemplates
};