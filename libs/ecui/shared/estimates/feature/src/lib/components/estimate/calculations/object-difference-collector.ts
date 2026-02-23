export function collectDeepDifferences(
  expected: unknown,
  actual: unknown,
  metadataKeysToRemove: Set<string>, 
  circularKeys: Set<string>
): string[] {
  const actualComparable = sanitizeComparisonValue(actual, metadataKeysToRemove, circularKeys);
  const expectedComparable = sanitizeComparisonValue(expected, metadataKeysToRemove, circularKeys);

  const differences: string[] = [];
  const path = '$';
  collectDeepDifferencesInternal(expectedComparable, actualComparable, path, differences);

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
  differences: string[]
): void {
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
      collectDeepDifferencesInternal(expectedArray[index], actualArray[index], `${path}[${index}]`, differences);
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
      collectDeepDifferencesInternal(expectedObject[key], actualObject[key], `${path}.${key}`, differences);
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