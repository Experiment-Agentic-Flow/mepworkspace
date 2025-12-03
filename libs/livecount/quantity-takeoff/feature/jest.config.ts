import jestConfigBuilder from '../../../../jest.config-builder';
import { join } from 'path';

const config = jestConfigBuilder('livecount/quantity-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 93,
      functions: 96,
      lines: 98,
    },
  },
});

config.moduleNameMapper = {
  ...config.moduleNameMapper,
  // Mock the *worker.util module
  '(.+)\\worker.util$': '$1worker.util.mock.ts',
};

// The "tsConfig" option is deprecated message can be ignored as it's handled by the jest.config-builder

export default config;
