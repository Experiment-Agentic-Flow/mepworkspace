import baseConfig from '../../../../../jest.config';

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
    "@hcworkspace/shared-platform-mep-authenticate-data-access": '<rootDir>../../../../../libs/shared/platform/mep-authenticate/data-access/src/index.ts',
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@hcworkspace/(.*)$": '<rootDir>../../../../../libs/$1/src/index.ts',
  },
  transformIgnorePatterns: [
    `<rootDir>../../../../../node_modules/@trimble-creator`,
  ],
  coverageDirectory: '<rootDir>../../../../../testreports/shared-estimating-custom-assemblies-data-access/coverage',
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
        outputPath: '<rootDir>../../../../../testreports/shared-estimating-custom-assemblies-data-access/shared-estimating-custom-assemblies-data-access.html',
      }
    ],
    [
      'jest-junit',
      {
        outputDirectory: '<rootDir>../../testreports/shared-estimating-custom-assemblies-data-access',
        outputName: 'shared-estimating-custom-assemblies-data-access.xml',
      }
    ]
  ]
};
