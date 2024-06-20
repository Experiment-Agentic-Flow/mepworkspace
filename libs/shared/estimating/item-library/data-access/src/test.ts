import 'jest-preset-angular/setup-jest';
import { calculateTimeRemaining } from '../../util/src';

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

jest.mock('@hcworkspace/shared/estimating/item-library/util', () => {
  return {
    __esModule: true,
    calculateTimeRemaining: jest.fn().mockImplementation(() => {
      return 10;
    }),
  };
});
