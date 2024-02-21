import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/custom-assemblies-new/data-access', {
  coverageThreshold: {
    global: {
      statements: 94,
      branches: 91,
      functions: 91,
      lines: 94
    }
  },
});
