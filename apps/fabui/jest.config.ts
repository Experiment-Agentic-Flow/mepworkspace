import jestConfigBuilder from '../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('fabui', {
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 70,
      functions: 80,
      lines: 80,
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
