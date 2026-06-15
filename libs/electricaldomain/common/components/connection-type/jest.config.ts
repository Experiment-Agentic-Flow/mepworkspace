const { pathsToModuleNameMapper } = require('ts-jest');
const tsConfig = require('../../../../../tsconfig.base.json');

module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  moduleDirectories: ['node_modules'],
  transformIgnorePatterns: ['node_modules/(?!(.*\\.mjs$|@jsverse|@preact/signals-core|devextreme|devextreme-angular))'],
  globals: {
    'ts-jest': {
      tsconfig: '<rootDir>/tsconfig.spec.json',
      stringifyContentPathRegex: '\\.html$',
    },
  },
  testMatch: ['**/+(*.)+(spec).+(ts)'],
  collectCoverage: true,
  coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
  coverageDirectory: '<rootDir>/../../../../../testreports/electricaldomain-common-components-connection-type/coverage',
  displayName: 'electricaldomain-common-components-connection-type',
  moduleNameMapper: {
    '^inferno$': '../../../../../node_modules/inferno/dist/index.cjs.min.js',
    '^libs/(.*)$': '<rootDir>/../../../../../libs/$1',
    '^apps/(.*)$': '<rootDir>/../../../../../apps/$1',
    ...pathsToModuleNameMapper(tsConfig.compilerOptions.paths, { prefix: '<rootDir>/../../../../../' }),
  },
};
