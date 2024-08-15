import 'jest-preset-angular/setup-jest';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation((value) => {
      // for test code, this should work
      return JSON.parse(JSON.stringify(value));
    }),
  };
});
