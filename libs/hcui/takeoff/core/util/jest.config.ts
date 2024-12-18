import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('hcui/takeoff/core/util', {
    coverageThreshold: {
      global: {
        functions: 100,
        statements: 100,
        branches: 100,
        lines: 100,
      },
    },
  });
