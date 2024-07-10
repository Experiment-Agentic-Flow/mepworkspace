import jestConfigBuilder from '../../../../../jest.config-builder';


export default jestConfigBuilder('shared/estimating/estimates/data-access', {
    coverageThreshold: {
      global: {
        functions: 98,
        statements: 98,
        branches: 97,
        lines: 98,
      },
    },
  });