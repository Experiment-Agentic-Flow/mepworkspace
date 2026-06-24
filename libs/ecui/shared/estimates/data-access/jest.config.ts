import jestConfigBuilder from '../../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/shared/estimates/data-access', {
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 82,
      functions: 89,
      lines: 95,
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
