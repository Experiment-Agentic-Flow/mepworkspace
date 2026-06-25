/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Static test-data for the "Add Item in Cost Library" scenario.
 *
 * Centralising literals here keeps the spec readable and makes it trivial
 * to run the same test with different data sets in the future.
 */
export const ADD_COST_LIBRARY_ITEM_DATA = {
  /** Prefix used when generating a unique cost library name per test run. */
  namePrefix: 'Automation CL Item',
  itemCode: '0000',
  description: 'Test Description for Pipe',
  partNumber: '02',
  takeoffUnit: 'LF',
  formulaName: 'Area of Length x Height',
  costTypes: {
    labor: 'Labor',
    material: 'Material',
  },
  costs: {
    laborProductivity: '5',
    laborRate: '2',
    materialPrice: '20',
    materialConversion: '5',
  },
  expectedUnitCosts: {
    labor: '10.00',    // laborRate × laborProductivity  = 2 × 5
    material: '100.00', // materialPrice × materialConversion = 20 × 5
  },
} as const;
