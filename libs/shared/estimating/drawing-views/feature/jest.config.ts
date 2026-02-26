import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/drawing-views/feature', {
    coverageThreshold: {
      global: {
        statements: 96,
        branches: 100,
        functions: 89,
        lines: 98,
      },
    }
  });

