import jestConfigBuilder from '../../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/content/distributor/management/data-access', {
  coverageThreshold: {
      global: {
        statements: 100,
        branches: 88,
        functions: 100,
        lines: 100,
      },
    }
});
