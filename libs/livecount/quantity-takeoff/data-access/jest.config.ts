import jestConfigBuilder from '../../../../jest.config-builder';

const config = jestConfigBuilder('livecount/quantity-takeoff/data-access', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 100,
      functions: 99,
      lines: 99,
    },
  },
});

config.moduleNameMapper = {
  ...config.moduleNameMapper,
  // Mock the *worker.util module
  '(.+)\\worker.util$': '$1worker.util.mock.ts',
};

export default config;