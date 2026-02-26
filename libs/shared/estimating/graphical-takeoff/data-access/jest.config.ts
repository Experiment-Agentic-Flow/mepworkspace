import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/data-access', {
  coverageThreshold: {
      global: {
        statements: 93,
        branches: 86,
        functions: 94,
        lines: 93,
      },
    }
});
