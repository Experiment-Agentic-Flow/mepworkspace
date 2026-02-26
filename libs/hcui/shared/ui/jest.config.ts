import jestConfigBuilder from '../../../../jest.config-builder.mts';


export default jestConfigBuilder('hcui/shared/ui', {
    coverageThreshold: {
      global: {
        statements: 98,
        branches: 19,
        functions: 96,
        lines: 98,
      },
    },
  });
