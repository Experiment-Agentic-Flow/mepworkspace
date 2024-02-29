import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/custom-assemblies/data-access', {
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 99,
      lines: 99,
      statements: 99,
    },
  },
});
