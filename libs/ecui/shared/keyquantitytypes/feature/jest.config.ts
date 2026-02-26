import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/keyquantitytypes/feature', {
    coverageThreshold: {
      global: {
        statements: 95,
        branches: 19,
        functions: 88,
        lines: 96,
      },
    },
  });
