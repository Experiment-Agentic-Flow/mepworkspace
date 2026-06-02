import jestConfigBuilder from '../../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/shared/cost-library/feature', {
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 77,
      functions: 85,
      lines: 85,
    },
  },
});

export default {
  ...baseConfig,
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    // Workaround for bare `libs/…` imports (instead of @hcworkspace/ aliases)
    // found in transitive dependencies (e.g. ecui/shared/components).
    '^libs/(.*)$': '<rootDir>/../../../../../libs/$1',
  },
};
