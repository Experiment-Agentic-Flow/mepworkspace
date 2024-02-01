import baseConfig from '../../../../jest.config';

const libName = "ctui-content-providers-feature";
const workspacePath = "../../../../"; // Same as baseConfig
const jestJunitPath = "../../";

export default {
  ...baseConfig,  
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  moduleNameMapper: {
    '^flat': `<rootDir>${workspacePath}node_modules/flat/index.js`,
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@hcworkspace/(.*)$": `<rootDir>${workspacePath}libs/$1/src/index.ts`,
  },
  coverageDirectory: `<rootDir>${workspacePath}testreports/${libName}/coverage`,
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100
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