import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/spreadsheet/feature', {
    coverageThreshold: {
      global: {
        statements: 82,
        branches: 19,
        functions: 85,
        lines: 83,
      },
    },
  });
