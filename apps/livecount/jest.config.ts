import jestConfigBuilder from '../../jest.config-builder';

const config =  jestConfigBuilder('livecount', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 94,
      functions: 95,
      lines: 98,
    },
  },
});

config.moduleNameMapper = {
  ...config.moduleNameMapper,
  // Mock the *worker.util module
  '(.+)\\worker.util$': '$1worker.util.mock.ts',
};

export default config;