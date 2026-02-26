import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/spreadsheet/feature', {
    coverageThreshold: {
      global: {
        statements: 83,
        branches: 71,
        functions: 86,
        lines: 84,
      },
    }
  });
