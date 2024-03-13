import baseConfig from '../../../../../jest.config';

const libName = "hcui-takeoff-estimate-assemblies-data-access";
const workspacePath = "../../../../../"; // Same as baseConfig
const jestJunitPath = "../../";

const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require(`${workspacePath}tsconfig.base.json`);

export default {
  ...baseConfig,
  displayName: 'hcui-takeoff-estimate-assemblies-data-access',
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, { prefix: `<rootDir>${workspacePath}` }),
  coverageDirectory: `<rootDir>${workspacePath}testreports/${libName}/coverage`,
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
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
