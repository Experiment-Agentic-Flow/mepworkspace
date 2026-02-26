import jestConfigBuilder from '../../../../../jest.config-builder.mts';


export default jestConfigBuilder('shared/estimating/drawing-views/data-access', {
    coverageThreshold: {
      global: {
        statements: 99,
        branches: 99,
        functions: 96,
        lines: 99,
      },
    },
  });
