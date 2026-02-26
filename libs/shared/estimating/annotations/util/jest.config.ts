import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/annotations/util', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 19,
      functions: 100,
      lines: 98,
    },
  },
});
