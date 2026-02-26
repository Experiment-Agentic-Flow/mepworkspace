import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/units/data-access', {
    coverageThreshold: {
      global: {
        statements: 84,
        branches: 54,
        functions: 82,
        lines: 84,
      },
    },
  });
