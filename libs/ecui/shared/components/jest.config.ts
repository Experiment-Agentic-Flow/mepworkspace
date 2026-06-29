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
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '^libs/(.*)$': '<rootDir>/../../../../libs/$1',
  },
};
