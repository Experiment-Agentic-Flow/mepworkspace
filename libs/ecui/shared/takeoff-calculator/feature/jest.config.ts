import jestConfigBuilder from '../../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/shared/takeoff-calculator/feature', {
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 78,
      functions: 91,
      lines: 90,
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
