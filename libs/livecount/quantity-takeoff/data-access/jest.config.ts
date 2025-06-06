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
  // Mock the data-processor-worker.util module
  '^.*data-processor-worker.util$': '<rootDir>/src/lib/utils/data-processor-worker.util.mock.ts',
};

export default config;