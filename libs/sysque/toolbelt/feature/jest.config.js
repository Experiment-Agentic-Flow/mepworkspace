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
        transform: {
          '^.+\\.(t|j)s$': ['ts-jest', { isolatedModules:true }]
      },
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
    coverageDirectory: '<rootDir>../../../../testreports/sysque-toolbelt-feature/coverage',
    coverageThreshold: {
      global: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80
      }
    },
    moduleNameMapper: {
      "^@/(.*)$": "<rootDir>/src/$1"
    },
    reporters: [
      'default',
      [
        'jest-html-reporter',
        {
          pageTitle: 'Test Report',
          outputPath: '<rootDir>../../../../testreports/sysque-toolbelt-feature/sysque-toolbelt-feature.html',
          includeFailureMsg: true,
          includeSuiteFailure: true
        }
      ],
      [
        'jest-junit',
      {
          suiteName: 'jest tests',
          outputDirectory: '<rootDir>../../testreports/sysque-toolbelt-feature',
          outputName: 'sysque-toolbelt-feature.xml',
          uniqueOutputName: 'false',
          classNameTemplate: '{classname}-{title}',
          titleTemplate: '{classname}-{title}'
      }
      ]
    ]
  };
  