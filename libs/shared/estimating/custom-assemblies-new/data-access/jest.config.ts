import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/custom-assemblies-new/data-access', {
  coverageThreshold: {
    global: {
      statements: 94,
      branches: 93,
      functions: 92,
      lines: 94
    }
  },
});
