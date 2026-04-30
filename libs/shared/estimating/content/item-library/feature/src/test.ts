import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
  };
});

