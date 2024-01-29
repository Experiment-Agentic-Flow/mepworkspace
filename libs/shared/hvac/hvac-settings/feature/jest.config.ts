import baseConfig from '../../../../../jest.config';

const libName = "shared-hvac-hvac-settings-feature";
const workspacePath = "../../../../../"; // Same as baseConfig
const jestJunitPath = "../../";

export default {
  ...baseConfig,
  setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
  globals: {
    'ts-jest': {
      ...baseConfig.globals['ts-jest'],
      tsconfig: ['<rootDir>/tsconfig.spec.json']
    }
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    '^flat': `<rootDir>${workspacePath}node_modules/flat/index.js`,
    "^@hcworkspace/(.*)$": `<rootDir>${workspacePath}libs/$1/src/index.ts`,
  },
  coverageDirectory: `<rootDir>${workspacePath}testreports/${libName}/coverage`,
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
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
