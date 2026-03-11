/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

module.exports = {
    preset: 'jest-preset-angular',
    setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
    moduleDirectories: [
      "node_modules"
    ],
    transformIgnorePatterns: ['node_modules/?!(.*\\.mjs$)'],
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
    collectCoverage: true,

    coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
    coverageDirectory: '<rootDir>/../../../../testreports/electricaldomain-protectivedevice-feature/coverage',
    coverageThreshold: {
      global: {
        statements: 83,
        branches: 56,
        functions: 75,
        lines: 82,
      },
    },
    moduleNameMapper: {
      "^@/(.*)$": "<rootDir>/src/$1",
      '^flat': '<rootDir>/../../../../node_modules/flat/index.js',
      '^availableLanguages': '<rootDir>/../../../common/data-access/src/lib/common.models',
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
          outputPath: '<rootDir>/../../../../testreports/electricaldomain-protectivedevice-feature/electricaldomain-protectivedevice-feature.html',
          includeFailureMsg: true,
          includeSuiteFailure: true
        }
      ],
      [
        'jest-junit',
        {
          suiteName: 'jest tests',
          outputDirectory: '<rootDir>../../testreports/electricaldomain-protectivedevice-feature',
          outputName: 'electricaldomain-protectivedevice-feature.xml',
          uniqueOutputName: 'false',
          classNameTemplate: '{classname}-{title}',
          titleTemplate: '{classname}-{title}'
        }
      ]
    ]
  };
