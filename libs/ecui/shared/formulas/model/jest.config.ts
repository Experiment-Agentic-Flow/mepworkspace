import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/formulas/model', {
    coverageThreshold: {
      global: {
        statements: 92,
        branches: 83,
        functions: 92,
        lines: 92,
      },
    }
  });
