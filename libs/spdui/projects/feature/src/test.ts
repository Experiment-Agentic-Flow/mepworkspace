import 'jest-preset-angular/setup-jest';

jest.mock('lodash/cloneDeep', () => {
    return {
      __esModule: true,
      default: (options) => {
        return options;
      },
    };
  });