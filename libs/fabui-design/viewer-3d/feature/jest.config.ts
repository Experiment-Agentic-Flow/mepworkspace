import jestConfigBuilder from '../../../../jest.config-builder.mts';
import { pathsToModuleNameMapper } from 'ts-jest';
import tsConfigBase from '../../../../tsconfig.base.json' with { type: 'json' };

const baseModuleNameMapper = pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, {
  prefix: '<rootDir>/../../../../',
});

export default jestConfigBuilder('fabui-design/viewer-3d/feature', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui-design/src/environments/environment$':
      '<rootDir>/../../../../apps/fabui-design/src/environments/environment.ts',
  },
  // @preact: devextreme's new grid internals (reached via the shared fabui
  // viewer-3d data-access barrel -> hcui takeoff grid columns -> mep-grid)
  // import @preact/signals-core, which ships ESM-only. Same pattern as
  // libs/fabui/viewer-3d/feature.
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse|@preact)'],
  coverageThreshold: {
    global: {
      statements: 18,
      branches: 19,
      functions: 18,
      lines: 18,
    },
  },
});
