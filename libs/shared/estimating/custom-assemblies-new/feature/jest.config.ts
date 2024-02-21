import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/custom-assemblies-new/feature', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 94,
      functions: 97,
      lines: 98,
    },
  },
});
