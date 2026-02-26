import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/drawings/data-access', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 96,
        functions: 98,
        lines: 99,
      },
    }
});
