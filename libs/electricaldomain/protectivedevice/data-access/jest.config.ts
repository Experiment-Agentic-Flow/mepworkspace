/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

module.exports = {
    preset: 'jest-preset-angular',
    setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
    "moduleDirectories": [
      "node_modules"
    ],
    globals: {
      'ts-jest': {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.html$',
        astTransformers: [
          "jest-preset-angular/build/InlineFilesTransformer",
          "jest-preset-angular/build/StripStylesTransformer"
        ],
      },
    },
    testMatch: ['**/+(*.)+(spec).+(ts)'],
    transformIgnorePatterns: ['node_modules/(?!.*\.mjs$|@jsverse)'],
    collectCoverage: true,
    coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
    coverageDirectory: '<rootDir>/../../../../testreports/electricaldomain-protectivedevice-data-access/coverage',
    coverageThreshold: {
      global: {
        statements: 87,
        branches: 76,
        functions: 79,
        lines: 88,
      },
    },
    moduleNameMapper: {
      "^@/(.*)$": "<rootDir>/src/$1",
      '^apps/(.*)$': '<rootDir>/../../../../apps/$1',
      '^libs/(.*)$': '<rootDir>/../../../../libs/$1',
      '^@hcworkspace/(.*)$': '<rootDir>/../../../../libs/$1/src/index.ts',
    },
    reporters: [
      'default',
      [
        'jest-html-reporter',
        {
          pageTitle: 'Test Report',
          outputPath: '<rootDir>/../../../../testreports/electricaldomain-protectivedevice-data-access/electricaldomain-protectivedevice-data-access.html',
          includeFailureMsg: true,
          includeSuiteFailure: true
        }
      ],
      [
        'jest-junit',
        {
          suiteName: 'jest tests',
          outputDirectory: '<rootDir>../../testreports/electricaldomain-protectivedevice-data-access',
          outputName: 'electricaldomain-protectivedevice-data-access.xml',
          uniqueOutputName: 'false',
          classNameTemplate: '{classname}-{title}',
          titleTemplate: '{classname}-{title}'
        }
      ]
    ]
  };