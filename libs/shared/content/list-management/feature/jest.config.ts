import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/content/list-management/feature',
  {
    coverageThreshold: {
      global: {
        branches: 100,
        functions: 95,
        lines: 98,
        statements: 98,
      },
    },
  }
);
