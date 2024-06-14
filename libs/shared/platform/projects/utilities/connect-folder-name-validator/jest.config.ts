import baseConfig from '../../../../../../jest.config';

const libName = 'shared-platform-projects-utilities-connect-folder-name-validator';
const workspacePath = '../../../../../../'; // Same as baseConfig
const jestJunitPath = '../../';

const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require(`${workspacePath}tsconfig.base.json`);

export default {
  ...baseConfig,
  displayName: 'shared/platform/projects/utilities/connect-folder-name-validator',
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, { prefix: `<rootDir>${workspacePath}` }),
  coverageDirectory: `<rootDir>${workspacePath}testreports/${libName}/coverage`,
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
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
