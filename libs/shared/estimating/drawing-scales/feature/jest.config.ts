import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/drawing-scales/feature', {
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 100,
        functions: 95,
        lines: 98,
      },
    }
});
