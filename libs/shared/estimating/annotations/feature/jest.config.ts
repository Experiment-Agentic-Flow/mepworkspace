import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/annotations/feature', {
  coverageThreshold: {
      global: {
        statements: 95,
        branches: 92,
        functions: 90,
        lines: 95,
      },
    }
});
