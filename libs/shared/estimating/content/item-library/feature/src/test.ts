import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
  };
});

jest.mock('@hcworkspace/shared/estimating/content/item-library/util', () => {
  return {
    ...jest.requireActual('@hcworkspace/shared/estimating/content/item-library/util'),
    extractCsvFileHeaders: jest.fn().mockImplementation(() => {
      return ["Description", "Supplier", "Total price"];
    }),
  };
});

