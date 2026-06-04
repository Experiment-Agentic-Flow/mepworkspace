import jestConfigBuilder from '../../../../../jest.config-builder.mts';

// Build base config first so we can extend its moduleNameMapper rather than replace it.
// The `libs/` catch-all is needed because ecui/shared/components uses bare
// `libs/ecui/...` import paths (instead of @hcworkspace/ aliases) in
// item-form-cost-row.component.ts — TypeScript resolves these via rootDirs but
// Jest requires an explicit mapping.
const baseConfig = jestConfigBuilder('ecui/shared/formulas/feature', {
  coverageThreshold: {
    global: {
      statements: 83,
      branches: 57,
      functions: 78,
      lines: 84,
    },
  },
});

export default {
  ...baseConfig,
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '^libs/(.*)$': '<rootDir>/../../../../../libs/$1',
  },
};
