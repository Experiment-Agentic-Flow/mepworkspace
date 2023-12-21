
/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export default {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  moduleDirectories: [
    "node_modules"
  ],
  automock: false,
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

  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@hcworkspace/(.*)$": '<rootDir>../../../../../libs/$1/src/index.ts',
  },

};
