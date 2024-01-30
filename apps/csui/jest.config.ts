import baseConfig from '../../jest.config';

const appName = "csui";
const workspacePath = "../../"; // Same as baseConfig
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
    '^flat': '<rootDir>../../node_modules/flat/index.js',
    //Modules that are not matching the usual patterns
    "@hcworkspace/shared/platform/terms-of-service/tokens": `<rootDir>${workspacePath}libs/shared/platform/terms-of-service/tokens.ts`,
    "@hcworkspace/shared-platform-mep-authenticate-data-access": `<rootDir>${workspacePath}libs/shared/platform/mep-authenticate/data-access/src/index.ts`,
    "@hcworkspace/shared/platform/user-settings-data-access": `<rootDir>${workspacePath}libs/shared/platform/user-settings/data-access/src/index.ts`,
    "@hcworkspace/(.*)$": `<rootDir>${workspacePath}libs/$1/src/index.ts`,
  },
  coverageDirectory: `<rootDir>${workspacePath}testreports/${appName}/coverage`,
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
        outputPath: `<rootDir>${workspacePath}testreports/${appName}/${appName}.html`,
      }
    ],
    [
      'jest-junit',
      {
        outputDirectory: `<rootDir>${jestJunitPath}testreports/${appName}`,
        outputName: `${appName}.xml`,
      }
    ]
  ]
};
