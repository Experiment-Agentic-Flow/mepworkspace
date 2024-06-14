import 'jest-preset-angular/setup-jest';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn((options) => JSON.parse(JSON.stringify(options))),
  };
});

jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
    BlockBlobClient: jest.fn().mockImplementation(() => {}),
  };
});
