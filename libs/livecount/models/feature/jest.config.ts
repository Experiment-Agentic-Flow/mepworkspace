import jestConfigBuilder from '../../../../jest.config-builder';

const config = jestConfigBuilder('livecount/models/feature', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 93,
      functions: 96,
      lines: 96,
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
