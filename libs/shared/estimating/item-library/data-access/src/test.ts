import 'jest-preset-angular/setup-jest';

jest.mock('@azure/storage-blob', () => {
  return {
    __esModule: true,
    BlockBlobClient: jest.fn().mockImplementation(() => {}),
  };
});

jest.mock('@hcworkspace/shared/estimating/item-library/util', () => {
  return {
    __esModule: true,
    calculateTimeRemaining: jest.fn().mockImplementation(() => {
      return 10;
    }),
  };
});
