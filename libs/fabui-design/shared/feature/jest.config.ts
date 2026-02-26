import jestConfigBuilder from '../../../../jest.config-builder.mts';
import { pathsToModuleNameMapper } from 'ts-jest';
import tsConfigBase from '../../../../tsconfig.base.json' with { type: 'json' };

const baseModuleNameMapper = pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, {
  prefix: '<rootDir>/../../../../',
});

export default jestConfigBuilder('fabui-design/shared/feature', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui-design/src/environments/environment$': '<rootDir>/../../../../apps/fabui-design/src/environments/environment.ts',
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse)'],
  coverageThreshold: {
      global: {
        statements: 27,
        branches: 11,
        functions: 17,
        lines: 27,
      },
    }
});
