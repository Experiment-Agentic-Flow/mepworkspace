import jestConfigBuilder from '../../../../jest.config-builder.mts';
import { pathsToModuleNameMapper } from 'ts-jest';
import tsConfigBase from '../../../../tsconfig.base.json' with { type: 'json' };

const baseModuleNameMapper = pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, {
  prefix: '<rootDir>/../../../../',
});

export default jestConfigBuilder('fabui/shared/data-access', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui/src/environments/environment$': '<rootDir>/../../../../apps/fabui/src/environments/environment.ts',
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse)'],
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 92,
        functions: 100,
        lines: 99,
      },
    }
});
