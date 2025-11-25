/**
 * 代码审查脚本
 * Code Review Script
 * 
 * 自动化代码质量检查
 * Automated code quality checks
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);

interface CheckResult {
  name: string;
  passed: boolean;
  duration: number;
  output: string;
  errorCount?: number;
  warningCount?: number;
}

/**
 * 运行命令并计时
 * Run command with timing
 */
async function runCheck(
  name: string,
  command: string,
): Promise<CheckResult> {
  const startTime = Date.now();
  console.log(`\n🔍 运行检查: ${name}...`);

  try {
    const { stdout, stderr } = await execAsync(command);
    const duration = Date.now() - startTime;

    // 解析输出中的错误和警告数量 (Parse error and warning counts)
    const errorMatch = stderr.match(/(\d+)\s+error/);
    const warningMatch = stderr.match(/(\d+)\s+warning/);

    const errorCount = errorMatch ? parseInt(errorMatch[1]) : 0;
    const warningCount = warningMatch ? parseInt(warningMatch[1]) : 0;

    const passed = errorCount === 0;

    console.log(
      passed
        ? `✅ ${name} 通过 (${duration}ms)`
        : `❌ ${name} 失败 - ${errorCount} 个错误, ${warningCount} 个警告 (${duration}ms)`,
    );

    return {
      name,
      passed,
      duration,
      output: stdout + stderr,
      errorCount,
      warningCount,
    };
  } catch (error: unknown) {
    const err = error as { stdout?: string; stderr?: string };
    const duration = Date.now() - startTime;

    console.log(`❌ ${name} 失败 (${duration}ms)`);

    return {
      name,
      passed: false,
      duration,
      output: err.stderr || 'Unknown error',
    };
  }
}

/**
 * 检查文件复杂度
 * Check file complexity
 */
async function checkComplexity(): Promise<void> {
  console.log('\n📊 检查代码复杂度...');

  const complexFiles: Array<{ file: string; lines: number }> = [];
  const srcDir = path.join(__dirname, '../src');

  function scanDirectory(dir: string): void {
    const files = fs.readdirSync(dir);

    for (const file of files) {
      const filePath = path.join(dir, file);
      const stats = fs.statSync(filePath);

      if (stats.isDirectory() && !file.includes('node_modules')) {
        scanDirectory(filePath);
      } else if (file.endsWith('.ts') && !file.endsWith('.spec.ts')) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n').length;

        if (lines > 300) {
          complexFiles.push({
            file: filePath.replace(srcDir, ''),
            lines,
          });
        }
      }
    }
  }

  scanDirectory(srcDir);

  if (complexFiles.length > 0) {
    console.log('\n⚠️  以下文件超过300行，建议拆分:');
    complexFiles
      .sort((a, b) => b.lines - a.lines)
      .forEach((f) => {
        console.log(`  - ${f.file}: ${f.lines} 行`);
      });
  } else {
    console.log('✅ 所有文件行数合理');
  }
}

/**
 * 检查未使用的依赖
 * Check unused dependencies
 */
async function checkDependencies(): Promise<CheckResult> {
  return runCheck(
    '未使用的依赖',
    'npx depcheck --ignores="@types/*,@nestjs/testing,jest,ts-jest"',
  );
}

/**
 * 生成报告
 * Generate report
 */
function generateReport(results: CheckResult[]): void {
  console.log('\n\n' + '='.repeat(60));
  console.log('📋 代码审查报告');
  console.log('='.repeat(60));

  const totalDuration = results.reduce((sum, r) => sum + r.duration, 0);
  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;

  console.log(`\n总计: ${passedCount}/${totalCount} 项检查通过`);
  console.log(`总耗时: ${(totalDuration / 1000).toFixed(2)}秒`);

  console.log('\n检查详情:');
  results.forEach((result) => {
    const status = result.passed ? '✅ 通过' : '❌ 失败';
    const details =
      result.errorCount !== undefined
        ? ` (${result.errorCount} 错误, ${result.warningCount} 警告)`
        : '';
    console.log(`  ${status} ${result.name}${details}`);
  });

  // 保存报告到文件 (Save report to file)
  const reportPath = path.join(__dirname, '../code-review-report.txt');
  const reportContent = `
代码审查报告
生成时间: ${new Date().toISOString()}

总计: ${passedCount}/${totalCount} 项检查通过
总耗时: ${(totalDuration / 1000).toFixed(2)}秒

检查详情:
${results
  .map((r) => {
    const status = r.passed ? '✅ 通过' : '❌ 失败';
    const details =
      r.errorCount !== undefined
        ? ` (${r.errorCount} 错误, ${r.warningCount} 警告)`
        : '';
    return `${status} ${r.name}${details}`;
  })
  .join('\n')}

失败项详情:
${results
  .filter((r) => !r.passed)
  .map((r) => `\n${r.name}:\n${r.output}`)
  .join('\n---\n')}
`;

  fs.writeFileSync(reportPath, reportContent);
  console.log(`\n📄 详细报告已保存到: ${reportPath}`);

  console.log('='.repeat(60));

  // 如果有失败的检查，退出码为1 (Exit with code 1 if any check failed)
  if (passedCount < totalCount) {
    process.exit(1);
  }
}

/**
 * 主函数
 * Main function
 */
async function main(): Promise<void> {
  console.log('🚀 开始代码审查...\n');

  const results: CheckResult[] = [];

  // 1. ESLint检查 (ESLint check)
  results.push(
    await runCheck(
      'ESLint代码规范',
      'npx eslint "src/**/*.ts" --max-warnings 0',
    ),
  );

  // 2. TypeScript编译检查 (TypeScript compilation check)
  results.push(await runCheck('TypeScript编译', 'npx tsc --noEmit'));

  // 3. 代码格式检查 (Code format check)
  results.push(await runCheck('Prettier格式', 'npx prettier --check "src/**/*.ts"'));

  // 4. 单元测试 (Unit tests)
  results.push(
    await runCheck('单元测试', 'npm run test -- --coverage --passWithNoTests'),
  );

  // 5. 依赖检查 (Dependency check)
  results.push(await checkDependencies());

  // 6. 复杂度检查 (Complexity check)
  await checkComplexity();

  // 生成报告 (Generate report)
  generateReport(results);
}

// 运行 (Run)
main().catch((error) => {
  console.error('❌ 代码审查失败:', error);
  process.exit(1);
});
