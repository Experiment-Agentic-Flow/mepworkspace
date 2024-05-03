import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff-settings/feature', {
    coverageThreshold: {
      global: {
        statements: 98,
        branches: 96,
        functions: 98,
        lines: 98,
      },
    },
  });
 