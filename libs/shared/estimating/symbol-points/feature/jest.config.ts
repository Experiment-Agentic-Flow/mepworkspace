/* eslint-disable */
import baseConfig from '../../../../../jest.config';

const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require('./../../../../../tsconfig.base.json');

const libName = 'shared-estimating-symbol-points-feature';
const workspacePath = '../../../../../'; // Same as baseConfig
const jestJunitPath = '../../';

export default {
  ...baseConfig,
  displayName: 'shared-estimating-symbol-points-feature',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, { prefix: `<rootDir>${workspacePath}` }),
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
