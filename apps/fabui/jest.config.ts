import jestConfigBuilder from '../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('fabui', {
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  coverageThreshold: {
      global: {
        statements: 95,
        branches: 92,
        functions: 84,
        lines: 95,
      },
    }
});

export default {
  ...baseConfig,
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '^apps/fabui/src/environments/environment$': '<rootDir>/src/environments/environment.ts',
  },
};
