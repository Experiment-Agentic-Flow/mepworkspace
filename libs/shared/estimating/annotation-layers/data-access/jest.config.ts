import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/annotation-layers/data-access', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 19,
      functions: 99,
      lines: 99,
    },
  },
});
