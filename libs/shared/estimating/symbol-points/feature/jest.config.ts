/* eslint-disable */
import baseConfig from '../../../../../jest.config';

const libName = 'shared-estimating-symbol-points-feature';
const workspacePath = '../../../../../'; // Same as baseConfig
const jestJunitPath = '../../';

export default {
  ...baseConfig,
  displayName: 'shared-estimating-symbol-points-feature',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],

  globals: {
    'ts-jest': {
      ...baseConfig.globals['ts-jest'],
      tsconfig: ['<rootDir>/tsconfig.spec.json'],
    },
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^flat': `<rootDir>${workspacePath}node_modules/flat/index.js`,
    '^@hcworkspace/(.*)$': `<rootDir>${workspacePath}libs/$1/src/index.ts`,
  },
  coverageDirectory: `<rootDir>${workspacePath}testreports/${libName}/coverage`,
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },

  reporters: [
    'default',
    [
      'jest-html-reporter',
      {
        outputPath: `<rootDir>${workspacePath}testreports/${libName}/${libName}.html`,
      },
    ],
    [
      'jest-junit',
      {
        outputDirectory: `<rootDir>${jestJunitPath}testreports/${libName}`,
        outputName: `${libName}.xml`,
      },
    ],
  ],
  transform: {
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
      },
    ],
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$)'],
  snapshotSerializers: [
    'jest-preset-angular/build/serializers/no-ng-attributes',
    'jest-preset-angular/build/serializers/ng-snapshot',
    'jest-preset-angular/build/serializers/html-comment',
  ],
};
