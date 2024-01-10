/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import baseConfig from '../../../../../jest.config';

export default {
  ...baseConfig,
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],

  globals: {
    'ts-jest': {
      ...baseConfig.globals['ts-jest'],
      tsconfig: ['<rootDir>/tsconfig.spec.json']
    },
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    '^flat': '<rootDir>../../../../../node_modules/flat/index.js',
    "^@hcworkspace/(.*)$": '<rootDir>../../../../../libs/$1/src/index.ts',
  },
  coverageDirectory: '<rootDir>../../../../../testreports/shared-hvac-standards-feature/coverage',
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  },

  reporters: [
    'default',
    [
      'jest-html-reporter',
      {
        outputPath: '<rootDir>../../../../../testreports/shared-hvac-standards-feature/shared-hvac-standards-feature.html',
      }
    ],
    [
      'jest-junit',
      {
        outputDirectory: '<rootDir>../../testreports/shared-hvac-standards-feature',
        outputName: 'shared-hvac-standards-feature.xml',
      }
    ]
  ]
};
