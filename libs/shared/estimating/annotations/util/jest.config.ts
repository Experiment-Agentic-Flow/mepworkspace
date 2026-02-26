import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/annotations/util', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 99,
        functions: 100,
        lines: 99,
      },
    }
});
