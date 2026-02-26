import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/graphical-takeoff-main/feature', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 93,
        functions: 100,
        lines: 99,
      },
    }
});
