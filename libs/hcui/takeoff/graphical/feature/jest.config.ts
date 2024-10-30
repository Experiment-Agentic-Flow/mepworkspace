// import jestConfigBuilder from '../../../../../jest.config-builder';


//   export default jestConfigBuilder("hcui/takeoff/graphical/feature", {
//       coverageThreshold: {
//         global: {
//           statements: 99,
//           branches: 99,
//           functions: 99,
//           lines: 99,
//         },
//       },
//     });
   
import baseConfig from '../../../../../jest.config';

const libName = "shared-estimating-annotations-util";
const workspacePath = "../../../../../"; // Same as baseConfig
const jestJunitPath = "../../";

const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require(`${workspacePath}tsconfig.base.json`);

export default {
  ...baseConfig,
  displayName: 'shared-estimating-annotations-util',
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, { prefix: `<rootDir>${workspacePath}` }),
  coverageDirectory: `<rootDir>${workspacePath}testreports/${libName}/coverage`,
  coverageThreshold: {
    global: {
      branches: 99,
      functions: 99,
      lines: 99,
      statements: 99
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
  