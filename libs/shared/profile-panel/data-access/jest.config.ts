import jestConfigBuilder from '../../../../jest.config-builder';
import type { Config } from 'jest';

const baseConfig = jestConfigBuilder('shared/profile-panel/data-access');

export default {
  ...baseConfig,
  testPathIgnorePatterns: ['user-profile.service.spec.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.spec.ts',
    '!src/test.ts',
    '!src/index.ts',
    '!src/**/__mocks__/**',
    '!**/user-profile.service.ts',
  ],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
} as Config;
