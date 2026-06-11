import '@hcworkspace/shared/testing/utilities/jest-extensions';
import 'jest-canvas-mock';
jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
  };
});
