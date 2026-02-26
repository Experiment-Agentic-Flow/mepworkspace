import jestConfigBuilder from '../../../../jest.config-builder.mts';
import { pathsToModuleNameMapper } from 'ts-jest';
import tsConfigBase from '../../../../tsconfig.base.json' with { type: 'json' };

const baseModuleNameMapper = pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, {
  prefix: '<rootDir>/../../../../',
});

export default jestConfigBuilder('fabui/viewer-3d/feature', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui/src/environments/environment$': '<rootDir>/../../../../apps/fabui/src/environments/environment.ts',
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse)'],
  coverageThreshold: {
      global: {
        statements: 86,
        branches: 82,
        functions: 82,
        lines: 89,
      },
    }
});
