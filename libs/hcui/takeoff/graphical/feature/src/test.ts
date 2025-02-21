import '@hcworkspace/shared/testing/utilities/jest-extensions';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});
HTMLCanvasElement.prototype.getContext = jest.fn();
