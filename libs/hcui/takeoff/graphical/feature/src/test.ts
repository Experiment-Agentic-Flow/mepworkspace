import '@hcworkspace/shared/testing/utilities/jest-extensions';
import 'jest-preset-angular/setup-jest';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});
HTMLCanvasElement.prototype.getContext = jest.fn();
