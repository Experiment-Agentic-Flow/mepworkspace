import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/drawing-views/feature', {
    coverageThreshold: {
      global: {
        statements: 85,
        branches: 85,
        functions: 85,
        lines: 85,
      },
    },
  });

