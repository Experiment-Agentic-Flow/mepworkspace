import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/custom-assemblies-new/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 98,
      functions: 96,
      lines: 98,
    }
  },
});
