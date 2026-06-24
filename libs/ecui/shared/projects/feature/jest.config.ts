import jestConfigBuilder from '../../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/shared/projects/feature', {
  coverageThreshold: {
    global: {
      statements: 65,
      branches: 50,
      functions: 65,
      lines: 65,
    },
  },
});

export default {
  ...baseConfig,
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '^libs/(.*)$': '<rootDir>/../../../../../libs/$1',
  },
};
