import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/drawing-compare/data-access', {
  coverageThreshold: {
    global: {
      branches: 19,
      functions: 99,
      lines: 99,
      statements: 99,
    },
  },
});
