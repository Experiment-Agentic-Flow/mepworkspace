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
    "^@hcworkspace/(?!shared)(.*)$": `<rootDir>${workspacePath}libs/$1/src/index.ts`,
    "@hcworkspace/shared-platform-mep-authenticate-data-access": `<rootDir>${workspacePath}libs/shared/platform/mep-authenticate/data-access/src/index.ts`,
    "@hcworkspace/shared/application-settings/data-access": `<rootDir>${workspacePath}libs/shared/application-settings/data-access/src/index.ts`,
    "@hcworkspace/shared/application-settings/feature": `<rootDir>${workspacePath}libs/shared/application-settings/feature/src/index.ts`,
    "@hcworkspace/shared/application-settings/model": `<rootDir>${workspacePath}libs/shared/application-settings/model/src/index.ts`,
    "@hcworkspace/shared/application/login-orchestration/data-access": `<rootDir>${workspacePath}libs/shared/application/login-orchestration/data-access/src/index.ts`,
    "@hcworkspace/shared/application/navigation/data-access": `<rootDir>${workspacePath}libs/shared/application/navigation/data-access/src/index.ts`,
    "@hcworkspace/shared/application/navigation/feature": `<rootDir>${workspacePath}libs/shared/application/navigation/feature/src/index.ts`,
    "@hcworkspace/shared/estimating/estimates/model": `<rootDir>${workspacePath}libs/shared/estimating/estimates/model/src/index.ts`,
    "@hcworkspace/shared/feature-flags/data-access": `<rootDir>${workspacePath}libs/shared/feature-flags/data-access/src/index.ts`,
    "@hcworkspace/shared/feature-flags/model": `<rootDir>${workspacePath}libs/shared/feature-flags/model/src/index.ts`,
    "@hcworkspace/shared/hvac/hvac-settings/feature": `<rootDir>${workspacePath}libs/shared/hvac/hvac-settings/feature/src/index.ts`,
    "@hcworkspace/shared/hvac/standards/data-access": `<rootDir>${workspacePath}libs/shared/hvac/standards/data-access/src/index.ts`,
    "@hcworkspace/shared/hvac/standards/feature": `<rootDir>${workspacePath}libs/shared/hvac/standards/feature/src/index.ts`,
    "@hcworkspace/shared/hvac/standards/model": `<rootDir>${workspacePath}libs/shared/hvac/standards/model/src/index.ts`,
    "@hcworkspace/shared/legacy/ipaddress": `<rootDir>${workspacePath}libs/shared/legacy/ipaddress/src/index.ts`,
    "@hcworkspace/shared/legacy/logger": `<rootDir>${workspacePath}libs/shared/legacy/logger/src/index.ts`,
    "@hcworkspace/shared/legacy/ui": `<rootDir>${workspacePath}libs/shared/legacy/ui/src/index.ts`,
    "@hcworkspace/shared/legacy/utils-common": `<rootDir>${workspacePath}libs/shared/legacy/utils-common/src/index.ts`,
    "@hcworkspace/shared/platform/gainsight/model": `<rootDir>${workspacePath}libs/shared/platform/gainsight/model/src/index.ts`,
    "@hcworkspace/shared/platform/gainsight/util": `<rootDir>${workspacePath}libs/shared/platform/gainsight/util/src/index.ts`,
    "@hcworkspace/shared/platform/logrocket/data-access": `<rootDir>${workspacePath}libs/shared/platform/logrocket/data-access/src/index.ts`,
    "@hcworkspace/shared/platform/mep-license/data-access": `<rootDir>${workspacePath}libs/shared/platform/mep-license/data-access/src/index.ts`,
    "@hcworkspace/shared/platform/mep-license/model": `<rootDir>${workspacePath}libs/shared/platform/mep-license/model/src/index.ts`,
    "@hcworkspace/shared/platform/projects/data-access": `<rootDir>${workspacePath}libs/shared/platform/projects/data-access/src/index.ts`,
    "@hcworkspace/shared/platform/projects/feature": `<rootDir>${workspacePath}libs/shared/platform/projects/feature/src/index.ts`,
    "@hcworkspace/shared/platform/projects/model": `<rootDir>${workspacePath}libs/shared/platform/projects/model/src/index.ts`,
    "@hcworkspace/shared/platform/terms-of-service/data-access": `<rootDir>${workspacePath}libs/shared/platform/terms-of-service/data-access/src/index.ts`,
    "@hcworkspace/shared/platform/terms-of-service/tokens": `<rootDir>${workspacePath}libs/shared/platform/terms-of-service/tokens.ts`,
    "@hcworkspace/shared/platform/user-settings-data-access": `<rootDir>${workspacePath}libs/shared/platform/user-settings/data-access/src/index.ts`,
    "@hcworkspace/shared/user-interface/directives": `<rootDir>${workspacePath}libs/shared/user-interface/directives/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-card": `<rootDir>${workspacePath}libs/shared/user-interface/mep-card/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-civic-address": `<rootDir>${workspacePath}libs/shared/user-interface/mep-civic-address/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-dialog": `<rootDir>${workspacePath}libs/shared/user-interface/mep-dialog/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-grid": `<rootDir>${workspacePath}libs/shared/user-interface/mep-grid/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-infographic": `<rootDir>${workspacePath}libs/shared/user-interface/mep-infographic/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs": `<rootDir>${workspacePath}libs/shared/user-interface/mep-navigation-breadcrumbs/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-slider-panel": `<rootDir>${workspacePath}libs/shared/user-interface/mep-slider-panel/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-spinner": `<rootDir>${workspacePath}libs/shared/user-interface/mep-spinner/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-toast": `<rootDir>${workspacePath}libs/shared/user-interface/mep-toast/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-toolbar": `<rootDir>${workspacePath}libs/shared/user-interface/mep-toolbar/src/index.ts`,
    "@hcworkspace/shared/user-interface/mep-tree": `<rootDir>${workspacePath}libs/shared/user-interface/mep-tree/src/index.ts`,
    "@hcworkspace/shared/user-interface/xng-breadcrumb": `<rootDir>${workspacePath}libs/shared/user-interface/xng-breadcrumb/src/index.ts`,
    "@hcworkspace/shared/utilities/svg-loader": `<rootDir>${workspacePath}libs/shared/utilities/svg-loader/src/index.ts`,
    "@hcworkspace/shared/utilities/transloco": `<rootDir>${workspacePath}libs/shared/utilities/transloco/src/index.ts`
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
