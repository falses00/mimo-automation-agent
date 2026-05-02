import { FastifyInstance } from 'fastify';

// Allowed commands for safety
const ALLOWED_COMMANDS = [
  'git status',
  'git log',
  'git diff',
  'npm install',
  'npm run build',
  'npm run test',
  'npm run dev',
  'npm run lint',
  'ls',
  'dir',
  'pwd',
  'echo',
];

// Dangerous commands that require explicit confirmation
const DANGEROUS_COMMANDS = [
  'git clone',
  'git push',
  'npm publish',
  'rm -rf',
  'sudo',
  'curl.*sh',
  'wget.*sh',
  'chmod',
  'chown',
];

interface PlanRequest {
  goal: string;
  workspace?: string;
  target?: string;
}

interface RunRequest {
  commands: string[];
  workspace?: string;
  dryRun?: boolean;
  explicitConfirm?: boolean;
}

interface BrowserRequest {
  url: string;
  action: 'open' | 'screenshot' | 'extract';
}

interface FilesRequest {
  workspace: string;
  action: 'list' | 'read' | 'create';
  path?: string;
  content?: string;
}

export async function automationRoutes(fastify: FastifyInstance) {
  // Plan automation
  fastify.post<{ Body: PlanRequest }>('/plan', async (request, reply) => {
    const { goal, workspace, target } = request.body;
    
    if (!goal) {
      return reply.status(400).send({ error: 'Goal is required' });
    }

    const plan: string[] = [];
    const risks: string[] = [];
    const requiredUserConfig: string[] = [];

    // Analyze goal and create plan
    if (goal.includes('clone') || goal.includes('下载')) {
      plan.push(`git clone ${target || '<repository-url>'}`);
      risks.push('将下载外部代码到本地');
      requiredUserConfig.push('选择目标目录');
    }

    if (goal.includes('install') || goal.includes('安装')) {
      plan.push('npm install');
      risks.push('将安装依赖包');
    }

    if (goal.includes('build') || goal.includes('构建')) {
      plan.push('npm run build');
    }

    if (goal.includes('test') || goal.includes('测试')) {
      plan.push('npm run test');
    }

    if (goal.includes('dev') || goal.includes('运行')) {
      plan.push('npm run dev');
      risks.push('将在本地启动开发服务器');
    }

    return {
      plan,
      risks,
      requiresConfirmation: risks.length > 0,
      dryRun: true,
      requiredUserConfig,
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  });

  // Run automation
  fastify.post<{ Body: RunRequest }>('/run', async (request, reply) => {
    const { commands, workspace, dryRun = true, explicitConfirm = false } = request.body;
    
    if (!commands || commands.length === 0) {
      return reply.status(400).send({ error: 'Commands are required' });
    }

    // Check for dangerous commands
    const dangerousFound: string[] = [];
    for (const cmd of commands) {
      for (const dangerous of DANGEROUS_COMMANDS) {
        if (new RegExp(dangerous, 'i').test(cmd)) {
          dangerousFound.push(cmd);
        }
      }
    }

    if (dangerousFound.length > 0 && !explicitConfirm) {
      return reply.status(403).send({
        error: 'Dangerous commands detected',
        dangerousCommands: dangerousFound,
        message: 'These commands require explicit confirmation. Set explicitConfirm: true',
      });
    }

    // If dry run, just return what would happen
    if (dryRun) {
      return {
        dryRun: true,
        wouldExecute: commands,
        workspace: workspace || 'current directory',
        meta: {
          timestamp: new Date().toISOString(),
        },
      };
    }

    // In real execution, we would run the commands here
    // For safety, we'll just return a success message
    return {
      dryRun: false,
      executed: commands,
      workspace: workspace || 'current directory',
      results: commands.map(cmd => ({
        command: cmd,
        status: 'simulated',
        output: 'Command execution simulated for safety',
      })),
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  });

  // Browser automation
  fastify.post<{ Body: BrowserRequest }>('/browser', async (request, reply) => {
    const { url, action } = request.body;
    
    if (!url) {
      return reply.status(400).send({ error: 'URL is required' });
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      return reply.status(400).send({ error: 'Invalid URL' });
    }

    return {
      url,
      action,
      result: 'Browser automation simulated',
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  });

  // File operations
  fastify.post<{ Body: FilesRequest }>('/files', async (request, reply) => {
    const { workspace, action, path, content } = request.body;
    
    if (!workspace) {
      return reply.status(400).send({ error: 'Workspace is required' });
    }

    // Validate workspace is not root
    if (workspace === '/' || workspace === 'C:\\') {
      return reply.status(403).send({ error: 'Cannot operate on root directory' });
    }

    return {
      workspace,
      action,
      path: path || workspace,
      result: 'File operation simulated',
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  });
}
