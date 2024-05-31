import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/item-library/feature', {
    coverageThreshold: {
      global: {
        statements: 98,
        branches: 100,
        functions: 95,
        lines: 98,
      },
    },
  });
