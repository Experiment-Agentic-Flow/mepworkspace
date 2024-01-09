/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import baseConfig from '../../../../../jest.config';

export default {
  ...baseConfig,
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  globals: {
    'ts-jest': {
      tsconfig: ['<rootDir>/tsconfig.spec.json'],
      stringifyContentPathRegex: '\\.html$',
      astTransformers: [
        "jest-preset-angular/build/InlineFilesTransformer",
        "jest-preset-angular/build/StripStylesTransformer"
      ],
    },
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    '^flat': '<rootDir>../../../../../node_modules/flat/index.js',
    "^@hcworkspace/(.*)$": '<rootDir>../../../../../libs/$1/src/index.ts',
  },
  collectCoverage: true,
  coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
  coverageDirectory: '<rootDir>../../../../../testreports/shared-hvac-standards-data-access/coverage',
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
        pageTitle: 'Test Report',
        outputPath: '<rootDir>../../../../../testreports/shared-hvac-standards-data-access/shared-hvac-standards-data-access.html',
        includeFailureMsg: true,
        includeSuiteFailure: true
      }
    ],
    [
      'jest-junit',
      {
        suiteName: 'jest tests',
        outputDirectory: '<rootDir>../../testreports/shared-hvac-standards-data-access',
        outputName: 'shared-hvac-standards-data-access.xml',
        uniqueOutputName: false,
        classNameTemplate: '{classname}-{title}',
        titleTemplate: '{classname}-{title}'
      }
    ]
  ]
};
