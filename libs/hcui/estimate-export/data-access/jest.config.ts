import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('hcui/estimate-export/data-access', {
    coverageThreshold: {
      global: {
        functions: 89,
        statements: 73,
        branches: 88,
        lines: 88,
      },
    },
  });
