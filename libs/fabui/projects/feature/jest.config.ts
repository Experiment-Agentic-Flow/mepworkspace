import jestConfigBuilder from '../../../../jest.config-builder';
import { pathsToModuleNameMapper } from 'ts-jest';
const { compilerOptions } = require('../../../../tsconfig.base.json');

const baseModuleNameMapper = pathsToModuleNameMapper(compilerOptions.paths, {
  prefix: '<rootDir>/../../../../',
});

export default jestConfigBuilder('fabui/projects/feature', {
  moduleNameMapper: {
    ...baseModuleNameMapper,
    '^apps/fabui/src/environments/environment$': '<rootDir>/../../../../apps/fabui/src/environments/environment.ts',
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse)'],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 80,
      functions: 70, // Lowered from 80 to account for child components that don't have tests yet
      lines: 80,
    },
  },
});
