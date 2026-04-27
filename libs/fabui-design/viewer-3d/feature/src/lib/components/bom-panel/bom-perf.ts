import { isDevMode } from '@angular/core';

/** Dev-only Performance API helpers for BOM diagnostics. */
export function bomPerfMark(name: string): void {
  if (!isDevMode() || typeof performance === 'undefined' || !performance.mark) {
    return;
  }
  try {
    performance.mark(`bom:${name}`);
  } catch {
    /* ignore */
  }
}

export function bomPerfMeasure(label: string, startMark: string, endMark: string): void {
  if (!isDevMode() || typeof performance === 'undefined' || !performance.measure) {
    return;
  }
  try {
    performance.measure(`bom:${label}`, `bom:${startMark}`, `bom:${endMark}`);
    const entries = performance.getEntriesByName(`bom:${label}`, 'measure');
    const last = entries[entries.length - 1];
    if (last) {
      // eslint-disable-next-line no-console -- perf diagnostics (dev only)
      console.debug(`[BOM perf] ${label}: ${Math.round(last.duration)}ms`);
    }
    performance.clearMarks(`bom:${startMark}`);
    performance.clearMarks(`bom:${endMark}`);
    performance.clearMeasures(`bom:${label}`);
  } catch {
    /* ignore */
  }
}
