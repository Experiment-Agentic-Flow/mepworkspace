import jestConfigBuilder from '../../../../../jest.config-builder.mts';


export default jestConfigBuilder('shared/estimating/estimates/data-access', {
    coverageThreshold: {
      global: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    }
  });