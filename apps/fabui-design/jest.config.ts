import jestConfigBuilder from '../../jest.config-builder.mts';
import { pathsToModuleNameMapper } from 'ts-jest';
import tsConfigBase from '../../tsconfig.base.json' with { type: 'json' };

const baseModuleNameMapper = pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, {
  prefix: '<rootDir>/../../',
});

export default jestConfigBuilder('fabui-design', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui-design/src/environments/environment$':
      '<rootDir>/../../apps/fabui-design/src/environments/environment.ts',
  },
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 69,
      functions: 78,
      lines: 90,
    },
  },
});
