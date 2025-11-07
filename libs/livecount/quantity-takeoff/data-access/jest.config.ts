import jestConfigBuilder from '../../../../jest.config-builder';

const config = jestConfigBuilder('livecount/quantity-takeoff/data-access', {
  coverageThreshold: {
    global: {
      statements: 96,
      branches: 92,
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

export default config;