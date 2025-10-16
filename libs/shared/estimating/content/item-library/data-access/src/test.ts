import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
    BlockBlobClient: jest.fn().mockImplementation(() => {}),
  };
});

jest.mock('@hcworkspace/shared/estimating/content/item-library/util', () => {
  return {
    __esModule: true,
    calculateTimeRemaining: jest.fn().mockImplementation(() => {
      return 10;
    }),
  };
});
