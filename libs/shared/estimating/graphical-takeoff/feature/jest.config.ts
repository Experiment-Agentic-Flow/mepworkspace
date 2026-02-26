import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/feature', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 98,
        functions: 97,
        lines: 99,
      },
    }
});
