import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/spreadsheet/feature', {
    coverageThreshold: {
      global: {
        statements: 80,
        branches: 65,
        functions: 80,
        lines: 80,
      },
    },
  });
