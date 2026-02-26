import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/content/list-management/feature',
  {
    coverageThreshold: {
      global: {
        statements: 98,
        branches: 100,
        functions: 95,
        lines: 98,
      },
    }
  }
);
