import jestConfigBuilder from '../../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/shared/estimates/feature', {
  coverageThreshold: {
    global: {
      statements: 74,
      branches: 64,
      functions: 77,
      lines: 75,
    },
  },
});

export default {
  ...baseConfig,
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    // Workaround for bare `libs/…` imports found in transitive dependencies
    '^libs/(.*)$': '<rootDir>/../../../../../libs/$1',
  },
};
