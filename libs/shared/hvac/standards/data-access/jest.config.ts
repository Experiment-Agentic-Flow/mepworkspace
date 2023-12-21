/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import baseConfig from '../../../../../jest.config';

export default {
  ...baseConfig,
  collectCoverage: true,
  coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
  coverageDirectory: '<rootDir>../../../../../testreports/hvac-standards-data-access/coverage',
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
        outputPath: '<rootDir>../../../../../testreports/hvac-standards-data-access/hvac-standards-data-access.html',
        includeFailureMsg: true,
        includeSuiteFailure: true
      }
    ]
  ]
};
