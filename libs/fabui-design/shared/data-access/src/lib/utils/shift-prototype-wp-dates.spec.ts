import type { IFabItem } from '../models/assembly.model';
import {
  getPrototypeWpDateOffsetDays,
  PROTOTYPE_WP_DATE_ANCHOR,
  shiftFabWorkPackageDates,
  shiftModelWpSeedDates,
  shiftPrototypeDate,
} from './shift-prototype-wp-dates';

describe('shift-prototype-wp-dates', () => {
  const demoToday = new Date('2026-07-06T12:00:00.000Z');

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(demoToday);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('computes offset days from the snapshot anchor to today', () => {
    expect(getPrototypeWpDateOffsetDays()).toBe(47);
    expect(getPrototypeWpDateOffsetDays(PROTOTYPE_WP_DATE_ANCHOR)).toBe(0);
  });

  it('shifts dates uniformly and preserves day distances', () => {
    const may18 = new Date('2026-05-18T00:00:00.000Z');
    const june8 = new Date('2026-06-08T00:00:00.000Z');
    const originalGapDays = (june8.getTime() - may18.getTime()) / 86_400_000;

    const shiftedMay18 = shiftPrototypeDate(may18)!;
    const shiftedJune8 = shiftPrototypeDate(june8)!;

    expect(shiftedMay18.toISOString()).toBe('2026-07-04T00:00:00.000Z');
    expect(shiftedJune8.toISOString()).toBe('2026-07-25T00:00:00.000Z');
    expect((shiftedJune8.getTime() - shiftedMay18.getTime()) / 86_400_000).toBe(originalGapDays);
  });

  it('returns undefined for missing dates and does not mutate inputs', () => {
    const original = new Date('2026-05-18T00:00:00.000Z');
    const before = original.getTime();

    expect(shiftPrototypeDate(undefined)).toBeUndefined();

    const shifted = shiftPrototypeDate(original)!;
    expect(original.getTime()).toBe(before);
    expect(shifted.getTime()).not.toBe(before);
  });

  it('shifts fab work package date fields', () => {
    const wp: IFabItem = {
      fabItemType: 'wp',
      id: 'wp-test',
      name: 'Test WP',
      deliveryDate: new Date('2026-06-08T00:00:00.000Z'),
      vdcDueDate: new Date('2026-05-18T00:00:00.000Z'),
      fabricationStartDate: new Date('2026-05-25T00:00:00.000Z'),
      createdDate: new Date('2026-05-19T09:08:24.021Z'),
    };

    const shifted = shiftFabWorkPackageDates(wp);

    expect(shifted.deliveryDate?.toISOString()).toBe('2026-07-25T00:00:00.000Z');
    expect(shifted.vdcDueDate?.toISOString()).toBe('2026-07-04T00:00:00.000Z');
    expect(shifted.fabricationStartDate?.toISOString()).toBe('2026-07-11T00:00:00.000Z');
    expect(shifted.createdDate?.toISOString()).toBe('2026-07-05T09:08:24.021Z');
    expect(wp.deliveryDate?.toISOString()).toBe('2026-06-08T00:00:00.000Z');
  });

  it('shifts only work packages on a model seed', () => {
    const seed = {
      modelId: 'test',
      workPackages: [
        {
          fabItemType: 'wp' as const,
          id: 'wp-1',
          name: 'WP 1',
          deliveryDate: new Date('2026-06-08T00:00:00.000Z'),
        },
      ],
      assemblies: [
        {
          fabItemType: 'assembly' as const,
          id: 'asm-1',
          name: 'ASM 1',
        },
      ],
    };

    const shifted = shiftModelWpSeedDates(seed);

    expect(shifted.workPackages[0].deliveryDate?.toISOString()).toBe('2026-07-25T00:00:00.000Z');
    expect(shifted.assemblies).toBe(seed.assemblies);
  });
});
