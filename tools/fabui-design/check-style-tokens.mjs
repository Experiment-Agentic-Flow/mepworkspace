import { execSync } from 'node:child_process';

const checks = [
  {
    name: 'hardcoded-box-shadow',
    pattern: /box-shadow\s*:\s*(?!var\(|none|inherit|initial)[^;]+;/g,
    message: 'Use a semantic shadow token instead of hardcoded box-shadow.',
  },
  {
    name: 'hardcoded-transition-duration',
    pattern: /(transition|animation)\s*:\s*[^;\n]*(\d+ms|\d*\.?\d+s)[^;\n]*;/g,
    message: 'Use motion duration/easing tokens for transition/animation timing.',
  },
  {
    name: 'hardcoded-z-index',
    pattern: /z-index\s*:\s*\d+/g,
    message: 'Use z-layer tokens instead of numeric z-index literals.',
  },
  {
    name: 'hex-literal',
    pattern: /#[0-9a-fA-F]{3,8}/g,
    message: 'Use semantic color tokens instead of raw hex literals.',
  },
];
const allowlistPatterns = [
  /var\(--modus-wc-color-[^)]+,\s*#[0-9a-fA-F]{3,8}\)/,
  /var\(--modus-wc-color-[^)]+,\s*rgba?\([^)]+\)\)/,
];

function isAllowedLine(line) {
  return allowlistPatterns.some((pattern) => pattern.test(line));
}

function isAllowedFinding(checkName, line) {
  if (checkName === 'hardcoded-transition-duration' && line.includes('--fab-motion-')) {
    return true;
  }
  if (checkName === 'hardcoded-box-shadow' && line.includes('var(--fab-shadow-')) {
    return true;
  }
  if (checkName === 'hardcoded-z-index' && line.includes('var(--fab-z-')) {
    return true;
  }
  if (checkName === 'hex-literal' && line.trim().startsWith('--fab-')) {
    return true;
  }
  return false;
}

function getDiffAddedScssLines() {
  const diff = execSync(
    'git diff --unified=0 -- apps/fabui-design/src libs/fabui-design',
    { encoding: 'utf8' }
  );
  const lines = diff.split('\n');
  const added = [];
  let currentFile = null;
  let currentLine = 0;

  for (const line of lines) {
    if (line.startsWith('+++ b/')) {
      const file = line.replace('+++ b/', '');
      currentFile = file.endsWith('.scss') ? file : null;
      continue;
    }
    if (!currentFile) continue;
    if (line.startsWith('@@')) {
      const match = line.match(/\+(\d+)/);
      currentLine = match ? Number(match[1]) : 0;
      continue;
    }
    if (line.startsWith('+') && !line.startsWith('+++')) {
      added.push({
        file: currentFile,
        line: currentLine,
        content: line.slice(1),
      });
      currentLine += 1;
      continue;
    }
    if (line.startsWith(' ') || line.startsWith('-')) {
      continue;
    }
  }
  return added;
}

function main() {
  const addedLines = getDiffAddedScssLines();
  const findings = [];

  for (const added of addedLines) {
    const content = added.content;
    if (isAllowedLine(content)) continue;
    for (const check of checks) {
      check.pattern.lastIndex = 0;
      if (check.pattern.test(content)) {
        if (isAllowedFinding(check.name, content)) continue;
        findings.push({
          check: check.name,
          message: check.message,
          file: added.file,
          line: added.line,
          snippet: content.trim(),
        });
      }
    }
  }

  if (findings.length === 0) {
    console.log('fabui token guardrails: no violations found in changed SCSS lines');
    return;
  }

  console.error(`fabui token guardrails: ${findings.length} violation(s) found`);
  for (const finding of findings.slice(0, 200)) {
    console.error(
      `- [${finding.check}] ${finding.file}:${finding.line} ${finding.message}\n  ${finding.snippet}`
    );
  }

  if (findings.length > 200) {
    console.error(`... truncated ${findings.length - 200} additional finding(s)`);
  }

  process.exitCode = 1;
}

try {
  main();
} catch (error) {
  console.error('fabui token guardrails failed to run:', error);
  process.exitCode = 1;
}
