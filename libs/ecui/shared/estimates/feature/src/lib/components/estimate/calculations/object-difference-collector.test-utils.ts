/**
 * Compares two values deeply and returns a list of human-readable differences.
 *
 * Comparison flow:
 * - Removes metadata and circular-reference keys before comparison.
 * - Treats null values as removed during sanitization.
 * - Uses tolerant numeric comparison with epsilon for finite numbers.
 *
 * `keysToIgnore` accepts dot-delimited path patterns relative to root `$`.
 * Path format uses object keys and array indexes as path segments.
 * Example runtime paths:
 * - `$.items[0].costItemsByCode.Labor.id`
 * - `$.items[0].wbsItemsByCode.RSMeans#2.parentWbsItemId`
 * - `$.totals[3].amount`
 *
 * Wildcards:
 * - `*` matches exactly one path segment.
 * - `**` matches zero or more parent path segments.
 *
 * Concrete ignore examples:
 * - Pattern: `**.costItemsByCode.*.id`
 *   Matches: `$.items[0].costItemsByCode.Labor.id`, `$.items[9].costItemsByCode.Material.id`
 *
 * - Pattern: `**.wbsItemsByCode.*.id`
 *   Matches: `$.items[0].wbsItemsByCode.RSMeans#1.id`
 *
 * - Pattern: `**.wbsItemsByCode.*.parentWbsItemId`
 *   Matches: `$.items[0].wbsItemsByCode.RSMeans#2.parentWbsItemId`
 *
 * - Pattern: `$.estimate.totals.id`
 *   Matches only that exact path (root-anchored)
 *
 * - Pattern: `**.id`
 *   Matches any `id` at any nesting depth
 *
 * Minimal usage:
 * ```ts
 * const differences = collectDeepDifferences(expected, actual, metadataKeysToRemove, circularKeys, [
 *   '**.costItemsByCode.*.id',
 *   '**.wbsItemsByCode.*.id',
 *   '**.wbsItemsByCode.*.parentWbsItemId',
 * ]);
 * ```
 */
export function collectDeepDifferences(
  expected: unknown,
  actual: unknown,
  metadataKeysToRemove: Set<string>, 
  circularKeys: Set<string>,
  keysToIgnore: string[] = []
): string[] {
  const actualComparable = sanitizeComparisonValue(actual, metadataKeysToRemove, circularKeys);
  const expectedComparable = sanitizeComparisonValue(expected, metadataKeysToRemove, circularKeys);
  const ignorePathPatterns = keysToIgnore
    .map(normalizeIgnorePattern)
    .filter((patternSegments) => patternSegments.length > 0);

  const differences: string[] = [];
  const path = '$';
  collectDeepDifferencesInternal(expectedComparable, actualComparable, path, [], differences, ignorePathPatterns);

  return differences;
}

function sanitizeComparisonValue(value: unknown, metadataKeysToRemove: Set<string>, circularKeys: Set<string>): unknown {
  return JSON.parse(JSON.stringify(value, (key, currentValue) => {
    if (metadataKeysToRemove.has(key) || circularKeys.has(key)) {
      return undefined;
    }
    if (currentValue === null) {
      return undefined;
    }
    return currentValue;
  }));
}

function collectDeepDifferencesInternal(
  expected: unknown,
  actual: unknown,
  path: string,
  pathSegments: string[],
  differences: string[],
  ignorePathPatterns: string[][]
): void {
  if (isPathIgnored(pathSegments, ignorePathPatterns)) {
    return;
  }

  if (expected === actual) {
    return;
  }

  const expectedIsArray = Array.isArray(expected);
  const actualIsArray = Array.isArray(actual);
  if (expectedIsArray || actualIsArray) {
    if (!expectedIsArray || !actualIsArray) {
      differences.push(`${path}: type mismatch (expected ${typeOfValue(expected)}, actual ${typeOfValue(actual)})`);
      return;
    }

    const expectedArray = expected as unknown[];
    const actualArray = actual as unknown[];

    if (expectedArray.length !== actualArray.length) {
      differences.push(`${path}: array length mismatch (expected ${expectedArray.length}, actual ${actualArray.length})`);
    }

    const maxLength = Math.max(expectedArray.length, actualArray.length);
    for (let index = 0; index < maxLength; index++) {
      collectDeepDifferencesInternal(
        expectedArray[index],
        actualArray[index],
        `${path}[${index}]`,
        [...pathSegments, `${index}`],
        differences,
        ignorePathPatterns
      );
    }
    return;
  }

  const expectedIsObject = isPlainObject(expected);
  const actualIsObject = isPlainObject(actual);
  if (expectedIsObject || actualIsObject) {
    if (!expectedIsObject || !actualIsObject) {
      differences.push(`${path}: type mismatch (expected ${typeOfValue(expected)}, actual ${typeOfValue(actual)})`);
      return;
    }

    const expectedObject = expected as Record<string, unknown>;
    const actualObject = actual as Record<string, unknown>;
    const keySet = new Set([...Object.keys(expectedObject), ...Object.keys(actualObject)]);

    for (const key of [...keySet].sort()) {
      collectDeepDifferencesInternal(
        expectedObject[key],
        actualObject[key],
        `${path}.${key}`,
        [...pathSegments, key],
        differences,
        ignorePathPatterns
      );
    }
    return;
  }

  if (typeof expected === 'number' && typeof actual === 'number') {
    const epsilon = 0.000001;
    if (Number.isFinite(expected) && Number.isFinite(actual) && Math.abs(expected - actual) <= epsilon) {
      return;
    }
  }

  differences.push(
    `${path}: expected ${formatValue(expected)} but got ${formatValue(actual)}`
  );
}

function normalizeIgnorePattern(pattern: string): string[] {
  const trimmedPattern = pattern.trim();
  if (trimmedPattern.length === 0 || trimmedPattern === '$') {
    return [];
  }

  const withoutRootPrefix = trimmedPattern.startsWith('$.') ? trimmedPattern.slice(2) : trimmedPattern;
  return withoutRootPrefix
    .split('.')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function isPathIgnored(pathSegments: string[], ignorePathPatterns: string[][]): boolean {
  return ignorePathPatterns.some((patternSegments) => isPathMatch(pathSegments, patternSegments, 0, 0));
}

function isPathMatch(
  pathSegments: string[],
  patternSegments: string[],
  pathIndex: number,
  patternIndex: number
): boolean {
  if (patternIndex === patternSegments.length) {
    return pathIndex === pathSegments.length;
  }

  const patternSegment = patternSegments[patternIndex];

  if (patternSegment === '**') {
    for (let nextPathIndex = pathIndex; nextPathIndex <= pathSegments.length; nextPathIndex++) {
      if (isPathMatch(pathSegments, patternSegments, nextPathIndex, patternIndex + 1)) {
        return true;
      }
    }
    return false;
  }

  if (pathIndex >= pathSegments.length) {
    return false;
  }

  if (patternSegment === '*' || patternSegment === pathSegments[pathIndex]) {
    return isPathMatch(pathSegments, patternSegments, pathIndex + 1, patternIndex + 1);
  }

  return false;
}

function isPlainObject(value: unknown): boolean {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function typeOfValue(value: unknown): string {
  if (Array.isArray(value)) {
    return 'array';
  }
  if (value === null) {
    return 'null';
  }
  return typeof value;
}

function formatValue(value: unknown): string {
  if (typeof value === 'string') {
    return `"${value}"`;
  }
  if (value === undefined) {
    return 'undefined';
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}