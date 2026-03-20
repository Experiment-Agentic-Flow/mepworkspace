import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/drawing-compare/feature', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 94,
      functions: 99,
      lines: 99,
    },
  },
});
