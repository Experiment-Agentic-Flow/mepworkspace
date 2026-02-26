import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/estimates/feature', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 97,
        functions: 98,
        lines: 99,
      },
    }
});
