/* eslint-disable */
import baseConfig from '../../../../../jest.config';

const libName = 'shared-estimating-item-library-feature';
const workspacePath = '../../../../../'; // Same as baseConfig
const jestJunitPath = '../../';

export default {
  ...baseConfig,
  displayName: 'shared-estimating-item-library-feature',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^flat': `<rootDir>${workspacePath}node_modules/flat/index.js`,
    '^@hcworkspace/(.*)/tokens$': `<rootDir>${workspacePath}libs/$1/tokens.ts`,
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
};
