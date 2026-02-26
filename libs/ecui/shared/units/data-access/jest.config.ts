import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/units/data-access', {
    coverageThreshold: {
      global: {
        statements: 88,
        branches: 60,
        functions: 84,
        lines: 88,
      },
    }
  });
