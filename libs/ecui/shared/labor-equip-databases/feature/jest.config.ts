import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/labor-equip-databases/feature', {
    coverageThreshold: {
      global: {
        statements: 85,
        branches: 72,
        functions: 83,
        lines: 86,
      },
    },
  });
