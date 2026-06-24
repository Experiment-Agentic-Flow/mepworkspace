import jestConfigBuilder from '../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/shared/components', {
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 82,
      functions: 90,
      lines: 90,
    },
  },
});

export default {
  ...baseConfig,
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '^libs/(.*)$': '<rootDir>/../../../../libs/$1',
  },
};
