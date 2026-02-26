import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/estimate-export/data-access', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 91,
        functions: 100,
        lines: 99,
      },
    }
});
