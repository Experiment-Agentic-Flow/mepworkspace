import '@hcworkspace/shared/testing/utilities/jest-extensions';
import 'jest-canvas-mock';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
  };
});
