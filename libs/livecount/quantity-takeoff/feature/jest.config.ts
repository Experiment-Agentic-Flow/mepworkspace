import jestConfigBuilder from '../../../../jest.config-builder';
import { join } from 'path';

const config = jestConfigBuilder('livecount/quantity-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 95,
      functions: 96,
      lines: 98,
    },
  },
});

// Create absolute path to the mock file using the current directory as base
const mockFilePath = join(__dirname, '../../../../libs/livecount/quantity-takeoff/data-access/src/lib/utils/data-processor-worker.util.mock.ts');

config.moduleNameMapper = {
  ...config.moduleNameMapper,
  // Mock the data-processor-worker.util module with an absolute path
  '\\.+/utils/data-processor-worker\\.util$': mockFilePath,
};

// The "tsConfig" option is deprecated message can be ignored as it's handled by the jest.config-builder

export default config;
