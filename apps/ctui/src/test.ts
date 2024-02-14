import 'jest-preset-angular/setup-jest';

jest.mock('@trimble-creator/assembly', () => {
  return {
    __esModule: true,
  };
});

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: (options) => {
      return options;
    },
  };
});