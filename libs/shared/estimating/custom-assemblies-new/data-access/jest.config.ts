import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/custom-assemblies-new/data-access', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 90,
      functions: 95,
      lines: 97,
    },
  },
});
