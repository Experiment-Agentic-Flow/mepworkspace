import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/spreadsheet/feature', {
    coverageThreshold: {
      global: {
        statements: 82,
        branches: 70,
        functions: 85,
        lines: 83,
      },
    },
  });
