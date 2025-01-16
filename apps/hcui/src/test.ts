import '@hcworkspace/shared/testing/utilities/jest-extensions';
jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
  };
});
