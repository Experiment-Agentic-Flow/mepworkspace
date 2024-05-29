import 'jest-preset-angular/setup-jest';

jest.mock('lodash/cloneDeep', () => {
  return {
      __esModule: true,
      default: jest.fn(() => {}),
      cloneDeep: jest.fn((data) => JSON.parse(JSON.stringify(data))),
  };
});