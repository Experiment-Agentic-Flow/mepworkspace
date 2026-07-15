import type { IFabItem } from '../models/assembly.model';

/** Corsa snapshot "as of" date for Westminster / University prototype WPs. */
export const PROTOTYPE_WP_DATE_ANCHOR = new Date('2026-05-20T00:00:00.000Z');

const MS_PER_UTC_DAY = 86_400_000;

function utcDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / MS_PER_UTC_DAY
  );
}

/** Calendar-day offset from the prototype anchor to the reference date (default: today). */
export function getPrototypeWpDateOffsetDays(referenceDate = new Date()): number {
  return utcDayNumber(referenceDate) - utcDayNumber(PROTOTYPE_WP_DATE_ANCHOR);
}

/** Shift a single date by the prototype offset; returns a new Date without mutating the input. */
export function shiftPrototypeDate(date: Date | undefined, referenceDate = new Date()): Date | undefined {
  if (!date) {
    return undefined;
  }

  const offsetDays = getPrototypeWpDateOffsetDays(referenceDate);
  if (offsetDays === 0) {
    return new Date(date.getTime());
  }

  const shifted = new Date(date.getTime());
  shifted.setUTCDate(shifted.getUTCDate() + offsetDays);
  return shifted;
}

/** Shift prototype date fields on a fabrication work-package seed item. */
export function shiftFabWorkPackageDates(wp: IFabItem, referenceDate = new Date()): IFabItem {
  return {
    ...wp,
    deliveryDate: shiftPrototypeDate(wp.deliveryDate, referenceDate),
    vdcDueDate: shiftPrototypeDate(wp.vdcDueDate, referenceDate),
    fabricationStartDate: shiftPrototypeDate(wp.fabricationStartDate, referenceDate),
    startDate: shiftPrototypeDate(wp.startDate, referenceDate),
    createdDate: shiftPrototypeDate(wp.createdDate, referenceDate),
  };
}

/** Shift all work-package dates on a model seed registry entry (assemblies unchanged). */
export function shiftModelWpSeedDates<T extends { workPackages: IFabItem[] }>(
  seed: T,
  referenceDate = new Date()
): T {
  return {
    ...seed,
    workPackages: seed.workPackages.map((wp) => shiftFabWorkPackageDates(wp, referenceDate)),
  };
}
