
import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  moduleDirectories: [
    'node_modules'
  ],
  testMatch: ['**/+(*.)+(spec).+(ts)'],
  collectCoverage: true,
  coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
  coverageDirectory: '<rootDir>../../../../testreports/shared-utilities-broadcast-channel/coverage',
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  reporters: [
    'default',
    [
      'jest-html-reporter',
      {
        pageTitle: 'Test Report',
        outputPath: '<rootDir>../../../../testreports/shared-utilities-broadcast-channel/shared-utilities-broadcast-channel.html',
        includeFailureMsg: true,
        includeSuiteFailure: true
      }
    ],
    [
      'jest-junit',
      {
        suiteName: 'jest tests',
        outputDirectory: '<rootDir>../../testreports/shared-utilities-broadcast-channel',
        outputName: 'shared-utilities-broadcast-channel.xml',
        uniqueOutputName: false,
        classNameTemplate: '{classname}-{title}',
        titleTemplate: '{classname}-{title}'
      }
    ]
  ]
};

export default config;
