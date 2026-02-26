import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/closeout/feature', {
    coverageThreshold: {
      global: {
        statements: 96,
        branches: 19,
        functions: 93,
        lines: 96
      },
    },
  });
  

