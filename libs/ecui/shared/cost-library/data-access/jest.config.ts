import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/cost-library/data-access', {
    coverageThreshold: {
      global: {
        statements: 82,
        branches: 61,
        functions: 78,
        lines: 83,
      },
    }
  });
