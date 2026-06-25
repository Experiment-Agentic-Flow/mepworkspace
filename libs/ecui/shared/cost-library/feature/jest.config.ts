import jestConfigBuilder from '../../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/shared/cost-library/feature', {
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 86,
      functions: 93,
      lines: 95,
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
