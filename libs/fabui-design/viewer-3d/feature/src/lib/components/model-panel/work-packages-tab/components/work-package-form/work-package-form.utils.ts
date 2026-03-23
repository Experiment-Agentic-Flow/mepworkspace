import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

export function dateToInputString(date: Date | string | undefined | null): string {
  if (!date) return '';
  const normalized = new Date(date);
  if (isNaN(normalized.getTime())) return '';
  return normalized.toISOString().split('T')[0];
}

export function parseWorkPackageName(name: string): { prefix: string; suffix: string } {
  if (!name) return { prefix: '', suffix: '' };
  const dashIdx = name.lastIndexOf('-');
  if (dashIdx > 0) {
    return {
      prefix: name.substring(0, dashIdx),
      suffix: name.substring(dashIdx + 1),
    };
  }
  return { prefix: name, suffix: '' };
}

export function getMostRecentWorkPackagePrefix(workPackages: IFabItem[]): string | null {
  if (workPackages.length === 0) return null;

  for (let i = workPackages.length - 1; i >= 0; i--) {
    const name = workPackages[i].name;
    if (!name) continue;
    const dashIdx = name.lastIndexOf('-');
    if (dashIdx > 0) {
      return name.substring(0, dashIdx);
    }
  }
  return null;
}

export function getNextWorkPackageNumberForPrefix(
  prefix: string,
  workPackages: IFabItem[]
): { next: number; padding: number } {
  const lowerPrefix = prefix.toLowerCase();
  let maxNumber = 0;
  let detectedPadding = 3;

  for (const wp of workPackages) {
    if (!wp.name) continue;
    const name = wp.name.toLowerCase();

    if (name.startsWith(lowerPrefix + '-')) {
      const suffix = wp.name.substring(prefix.length + 1);
      const num = parseInt(suffix, 10);
      if (!isNaN(num) && num > maxNumber) {
        maxNumber = num;
        detectedPadding = Math.max(suffix.length, 3);
      }
    }
  }

  return { next: maxNumber + 1, padding: detectedPadding };
}
