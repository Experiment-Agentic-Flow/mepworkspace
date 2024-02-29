import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/custom-assemblies/feature', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 96,
      functions: 99,
      lines: 99,
    },
  },
});
