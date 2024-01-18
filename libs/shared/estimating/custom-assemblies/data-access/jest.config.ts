import baseConfig from '../../../../../jest.config';

const libName = "shared-estimating-custom-assemblies-data-access";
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
    '^flat': `<rootDir>${workspacePath}node_modules/flat/index.js`,
    "@hcworkspace/shared-platform-mep-authenticate-data-access": `<rootDir>${workspacePath}libs/shared/platform/mep-authenticate/data-access/src/index.ts`,
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@hcworkspace/(.*)$": `<rootDir>${workspacePath}libs/$1/src/index.ts`,
  },
  transformIgnorePatterns: [
    `<rootDir>${workspacePath}node_modules/@trimble-creator`,
  ],
  coverageDirectory: `<rootDir>${workspacePath}testreports/${libName}/coverage`,
  coverageThreshold: {
    global: {
      branches: 100,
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
