import 'jest-preset-angular/setup-jest';

jest.mock('lodash/cloneDeep', () => {
  return {
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});
