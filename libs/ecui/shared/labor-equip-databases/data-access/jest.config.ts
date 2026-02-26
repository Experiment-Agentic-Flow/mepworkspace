import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/labor-equip-databases/data-access', {
    coverageThreshold: {
      global: {
        statements: 95,
        branches: 19,
        functions: 91,
        lines: 96,
      },
    },
  });
