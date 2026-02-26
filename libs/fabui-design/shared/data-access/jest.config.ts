import jestConfigBuilder from '../../../../jest.config-builder.mts';
import { pathsToModuleNameMapper } from 'ts-jest';
import tsConfigBase from '../../../../tsconfig.base.json' with { type: 'json' };

const baseModuleNameMapper = pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, {
  prefix: '<rootDir>/../../../../',
});

export default jestConfigBuilder('fabui-design/shared/data-access', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui-design/src/environments/environment$': '<rootDir>/../../../../apps/fabui-design/src/environments/environment.ts',
    '^apps/fabui/src/environments/environment$': '<rootDir>/../../../../apps/fabui/src/environments/environment.ts',
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse)'],
  coverageThreshold: {
      global: {
        statements: 29,
        branches: 18,
        functions: 29,
        lines: 30,
      },
    }
});
