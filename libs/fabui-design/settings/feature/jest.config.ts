import jestConfigBuilder from '../../../../jest.config-builder.mts';
import { pathsToModuleNameMapper } from 'ts-jest';
import tsConfigBase from '../../../../tsconfig.base.json' with { type: 'json' };

const baseModuleNameMapper = pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, {
  prefix: '<rootDir>/../../../../',
});

export default jestConfigBuilder('fabui-design/settings/feature', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui-design/src/environments/environment$':
      '<rootDir>/../../../../apps/fabui-design/src/environments/environment.ts',
  },
  // @preact: devextreme's new grid internals (reached transitively via the shared
  // fabui BOM datasource -> fabui-design data-access) import @preact/signals-core,
  // which ships ESM-only. Same pattern as the sibling fabui-design jest configs.
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse|@preact)'],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 19,
      functions: 80,
      lines: 80,
    },
  },
});
