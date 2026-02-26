import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/annotation-styles/feature', {
  coverageThreshold: {
      global: {
        statements: 100,
        branches: 98,
        functions: 100,
        lines: 100,
      },
    }
});
