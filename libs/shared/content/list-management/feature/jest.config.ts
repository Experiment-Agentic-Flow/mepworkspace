import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/content/list-management/feature',
  {
    coverageThreshold: {
      global: {
        branches: 100,
        functions: 98,
        lines: 99,
        statements: 99,
      },
    },
  }
);
