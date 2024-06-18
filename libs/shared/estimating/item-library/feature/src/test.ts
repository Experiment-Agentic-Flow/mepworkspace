import 'jest-preset-angular/setup-jest';

jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
  };
});
