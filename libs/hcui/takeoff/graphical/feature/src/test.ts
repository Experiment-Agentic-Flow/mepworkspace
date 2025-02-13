import '@hcworkspace/shared/testing/utilities/jest-extensions';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});
HTMLCanvasElement.prototype.getContext = jest.fn();
