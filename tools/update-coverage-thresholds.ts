#!/usr/bin/env tsx
import * as fs from 'fs';
import * as path from 'path';

interface CoverageData {
  projectName: string;
  statements: number;
  branches: number;
  functions: number;
  lines: number;
}

// Map nx project names to file paths
function getJestConfigPath(projectName: string): string | null {
  // Convert project name format (e.g., "shared-platform-project-files-feature") to path
  const parts = projectName.split('-');

  // Determine if it's an app or lib
  const isApp = [
    'admin',
    'ai',
    'analytics',
    'csui',
    'ctui',
    'ecui',
    'electricaldomain',
    'fabui',
    'fmsconnect',
    'hangers',
    'hcui',
    'livecount',
    'materials',
    'quick',
    'spdui',
    'sxmobile',
    'sxui',
    'sysque',
    'vendorweb3d',
  ].some((app) => projectName.startsWith(app));

  if (isApp) {
    // Handle app jest configs
    const appName = projectName;
    return `apps/${appName}/jest.config.ts`;
  }

  // Handle lib jest configs - need to map to correct structure
  // Example: shared-platform-project-files-feature -> libs/shared/platform/project-files/feature/jest.config.ts
  let libPath = 'libs';

  for (const part of parts) {
    libPath = path.join(libPath, part);
  }

  return `${libPath}/jest.config.ts`;
}

// Strip ANSI escape codes from a string
function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

// Extract coverage data from log file
function parseCoverageFromLog(logPath: string): Map<string, CoverageData> {
  const content = fs.readFileSync(logPath, 'utf-8');
  const lines = content.split('\n');

  const coverageMap = new Map<string, CoverageData>();
  const projectRegex = /nx run ([\w-]+):test/;
  const coverageRegex = /^build\s+\d{2}-\w{3}-\d{4}\s+\d{2}:\d{2}:\d{2}\s+(.+?)\s*:\s*([\d.]+)%/;

  let currentProject: string | null = null;
  let inCoverageSummary = false;
  let coverageData: Partial<CoverageData> = {};

  for (let i = 0; i < lines.length; i++) {
    const line = stripAnsi(lines[i]);

    // Detect project name
    const projectMatch = line.match(projectRegex);
    if (projectMatch) {
      currentProject = projectMatch[1];
      inCoverageSummary = false;
      coverageData = {};
    }

    // Detect coverage summary section
    if (line.includes('Coverage summary')) {
      inCoverageSummary = true;
      continue;
    }

    // Extract coverage metrics
    if (inCoverageSummary && currentProject) {
      // Parse lines like: "build	19-Jan-2026 16:39:55	Statements   : 100% ( 118/118 )"
      if (line.includes('Statements')) {
        const match = line.match(/([\d.]+)%/);
        if (match) coverageData.statements = parseFloat(match[1]);
      } else if (line.includes('Branches')) {
        const match = line.match(/([\d.]+)%/);
        if (match) coverageData.branches = parseFloat(match[1]);
      } else if (line.includes('Functions')) {
        const match = line.match(/([\d.]+)%/);
        if (match) coverageData.functions = parseFloat(match[1]);
      } else if (line.includes('Lines')) {
        const match = line.match(/([\d.]+)%/);
        if (match) coverageData.lines = parseFloat(match[1]);
      }

      // Check if we have all metrics
      if (
        coverageData.statements !== undefined &&
        coverageData.branches !== undefined &&
        coverageData.functions !== undefined &&
        coverageData.lines !== undefined
      ) {
        coverageMap.set(currentProject, {
          projectName: currentProject,
          statements: Math.floor(coverageData.statements),
          branches: Math.floor(coverageData.branches),
          functions: Math.floor(coverageData.functions),
          lines: Math.floor(coverageData.lines),
        });

        inCoverageSummary = false;
        currentProject = null;
        coverageData = {};
      }
    }

    // Exit coverage summary when we hit the separator line
    if (line.includes('================') && inCoverageSummary) {
      inCoverageSummary = false;
    }
  }

  return coverageMap;
}

// Extract existing coverageThreshold values if present (ordered statements/branches/functions/lines)
function readExistingThreshold(content: string): CoverageData['statements'][] | null {
  const comment = '(?:\\/\\*[\\s\\S]*?\\*\\/\\s*|//[^\\n]*\\n\\s*)*';
  const match = content.match(
    new RegExp(
      `coverageThreshold\\s*:\\s*\\{\\s*${comment}global\\s*:\\s*\\{\\s*statements\\s*:\\s*(\\d+)\\s*,\\s*branches\\s*:\\s*(\\d+)\\s*,\\s*functions\\s*:\\s*(\\d+)\\s*,\\s*lines\\s*:\\s*(\\d+)\\s*,?\\s*\\}\\s*,?\\s*\\}\\s*,?`,
      's'
    )
  );
  if (!match) return null;
  return [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10), parseInt(match[4], 10)];
}

// Update jest.config.ts file with coverage thresholds
function updateJestConfig(filePath: string, coverage: CoverageData): boolean {
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${filePath}`);
    return false;
  }

  const content = fs.readFileSync(filePath, 'utf-8');

  const newThresholdBlock = `coverageThreshold: {
      global: {
        statements: ${coverage.statements},
        branches: ${coverage.branches},
        functions: ${coverage.functions},
        lines: ${coverage.lines},
      },
    }`;

  const existingThreshold = readExistingThreshold(content);
  const hasCoverageThreshold = content.includes('coverageThreshold');

  if (hasCoverageThreshold) {
    if (existingThreshold) {
      const [s, b, f, l] = existingThreshold;
      const matches =
        s === coverage.statements && b === coverage.branches && f === coverage.functions && l === coverage.lines;
      if (matches) {
        console.log(`⏭️  Skipping ${filePath} (coverageThreshold already matches log)`);
        return false;
      }
    }

    // Replace existing block with the new values (even if parse failed above)
    const comment = '(?:\\/\\*[\\s\\S]*?\\*\\/\\s*|//[^\\n]*\\n\\s*)*';
    const coverageBlockRegex = new RegExp(
      `(coverageThreshold\\s*:\\s*\\{\\s*${comment}global\\s*:\\s*\\{[\\s\\S]*?\\}\\s*,?\\s*\\}\\s*,?)`
    );
    if (coverageBlockRegex.test(content)) {
      const newContent = content.replace(coverageBlockRegex, newThresholdBlock);
      fs.writeFileSync(filePath, newContent, 'utf-8');
      console.log(`♻️  Updated existing coverageThreshold in ${filePath}`);
      return true;
    } else {
      console.log(`⚠️  Found coverageThreshold but could not replace in ${filePath}`);
      return false;
    }
  }

  // Skip adding a brand-new block if all coverage is at 100%
  if (
    coverage.statements === 100 &&
    coverage.branches === 100 &&
    coverage.functions === 100 &&
    coverage.lines === 100
  ) {
    console.log(`⏭️  Skipping ${filePath} (coverage already at 100%)`);
    return false;
  }

  // Build the coverage threshold object to append to jestConfigBuilder
  const thresholdConfig = `, {
    ${newThresholdBlock}
  }`;

  // Find the jestConfigBuilder call and add the threshold
  const builderRegex = /(jestConfigBuilder\([^)]+\))(;)/;

  if (builderRegex.test(content)) {
    const newContent = content.replace(builderRegex, `$1${thresholdConfig}$2`);
    fs.writeFileSync(filePath, newContent, 'utf-8');
    console.log(`✅ Updated ${filePath}`);
    return true;
  } else {
    console.log(`⚠️  Could not parse ${filePath}`);
    return false;
  }
}

// Find actual jest.config.ts path by searching the workspace
function findJestConfigPath(projectName: string): string | null {
  const possiblePaths = [
    // Try libs first with various structures
    `libs/${projectName.replace(/-/g, '/')}/jest.config.ts`,
    // Try apps
    `apps/${projectName}/jest.config.ts`,
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }

  // Search more systematically
  try {
    const searchDirs = ['libs', 'apps'];
    for (const dir of searchDirs) {
      const result = searchDirectory(dir, projectName);
      if (result) return result;
    }
  } catch (e) {
    // Ignore search errors
  }

  return null;
}

function searchDirectory(dir: string, projectName: string): string | null {
  if (!fs.existsSync(dir)) return null;

  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        // Check if this directory has a project.json with matching name
        const projectJsonPath = path.join(fullPath, 'project.json');
        if (fs.existsSync(projectJsonPath)) {
          try {
            const projectJson = JSON.parse(fs.readFileSync(projectJsonPath, 'utf-8'));
            if (projectJson.name === projectName) {
              const jestConfigPath = path.join(fullPath, 'jest.config.ts');
              if (fs.existsSync(jestConfigPath)) {
                return jestConfigPath;
              }
            }
          } catch (e) {
            // Ignore JSON parse errors
          }
        }

        // Recurse into subdirectory
        const result = searchDirectory(fullPath, projectName);
        if (result) return result;
      }
    }
  } catch (e) {
    // Ignore directory read errors
  }

  return null;
}

// Main execution
function main() {
  const logFilePath = process.argv[2] || 'plan-1425672156-KARMAANGJOB-6.txt';

  if (!fs.existsSync(logFilePath)) {
    console.error(`❌ Log file not found: ${logFilePath}`);
    process.exit(1);
  }

  console.log(`📖 Parsing log file: ${logFilePath}`);
  const coverageMap = parseCoverageFromLog(logFilePath);

  console.log(`\n📊 Found coverage data for ${coverageMap.size} projects\n`);

  let updated = 0;
  let notFound = 0;
  let skipped = 0;
  let skippedFullCoverage = 0;

  for (const [projectName, coverage] of coverageMap) {
    const jestConfigPath = findJestConfigPath(projectName);

    if (!jestConfigPath) {
      console.log(`❌ Could not find jest.config.ts for: ${projectName}`);
      notFound++;
      continue;
    }

    // Check if this would be skipped due to 100% coverage
    const isFullCoverage =
      coverage.statements === 100 && coverage.branches === 100 && coverage.functions === 100 && coverage.lines === 100;

    const wasUpdated = updateJestConfig(jestConfigPath, coverage);
    if (wasUpdated) {
      updated++;
    } else if (isFullCoverage && !wasUpdated) {
      skippedFullCoverage++;
    } else {
      skipped++;
    }
  }

  console.log(`\n📈 Summary:`);
  console.log(`   ✅ Updated: ${updated}`);
  console.log(`   ⏭️  Skipped (already configured): ${skipped}`);
  console.log(`   💯 Skipped (100% coverage): ${skippedFullCoverage}`);
  console.log(`   ❌ Not found: ${notFound}`);
}

main();
