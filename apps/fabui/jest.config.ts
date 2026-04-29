import jestConfigBuilder from '../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('fabui', {
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90,
    },
  },
});

export default {
  ...baseConfig,
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '^apps/fabui/src/environments/environment$': '<rootDir>/src/environments/environment.ts',
  },
};
