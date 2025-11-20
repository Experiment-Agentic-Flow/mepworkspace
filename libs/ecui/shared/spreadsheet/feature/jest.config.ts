import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/spreadsheet/feature', {
    coverageThreshold: {
      global: {
        statements: 83,
        branches: 71,
        functions: 85,
        lines: 83,
      },
    },
  });
