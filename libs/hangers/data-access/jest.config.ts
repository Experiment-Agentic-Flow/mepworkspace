import baseConfig from '../../../jest.config';

const libName = "hangers-data-access";
const workspacePath = "../../../"; // Same as baseConfig
const jestJunitPath = "../../";

import { pathsToModuleNameMapper } from 'ts-jest';
const { compilerOptions } = require(`${workspacePath}tsconfig.base.json`);

export default {
  ...baseConfig,
  displayName: 'hangers-data-access',
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, { prefix: `<rootDir>${workspacePath}` }),
  coverageDirectory: `<rootDir>${workspacePath}testreports/${libName}/coverage`,
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85
    }
  },

  reporters: [
    'default',
    [
      'jest-html-reporter',
      {
        outputPath: `<rootDir>${workspacePath}testreports/${libName}/${libName}.html`,
      }
    ],
    [
      'jest-junit',
      {
        outputDirectory: `<rootDir>${jestJunitPath}testreports/${libName}`,
        outputName: `${libName}.xml`,
      }
    ]
  ]
};