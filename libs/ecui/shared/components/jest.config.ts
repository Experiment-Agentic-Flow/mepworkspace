import jestConfigBuilder from '../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/shared/components', {
  coverageThreshold: {
    global: {
      statements: 92,
      branches: 82,
      functions: 92,
      lines: 93,
    },
  },
});

export default {
  ...baseConfig,
  // Ignore test-utils from code coverage since there are paths only used when generating the expected json files, which is disabled by default
  coveragePathIgnorePatterns: [
    ...((baseConfig as { coveragePathIgnorePatterns?: string[] }).coveragePathIgnorePatterns ?? []),
    '\\.test-utils\\.ts$',
  ],
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '^libs/(.*)$': '<rootDir>/../../../../libs/$1',
  },
};
