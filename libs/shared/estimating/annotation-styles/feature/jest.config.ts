import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/annotation-styles/feature', {
    coverageThreshold: {
      global: {
        statements: 95,
        branches: 94,
        functions: 92,
        lines: 92,
      },
    },
  });
