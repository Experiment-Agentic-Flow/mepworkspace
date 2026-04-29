import jestConfigBuilder from '../../../../jest.config-builder.mts';
import { pathsToModuleNameMapper } from 'ts-jest';
import tsConfigBase from '../../../../tsconfig.base.json' with { type: 'json' };

const baseModuleNameMapper = pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, {
  prefix: '<rootDir>/../../../../',
});

export default jestConfigBuilder('fabui-design/shared/feature', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui-design/src/environments/environment$':
      '<rootDir>/../../../../apps/fabui-design/src/environments/environment.ts',
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse|@preact)'],
  coverageThreshold: {
    global: {
      statements: 0,
      branches: 0,
      functions: 0,
      lines: 0,
    },
  },
});
