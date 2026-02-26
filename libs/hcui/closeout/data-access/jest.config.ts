import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/closeout/data-access', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 96,
        functions: 97,
        lines: 99,
      },
    }
});
