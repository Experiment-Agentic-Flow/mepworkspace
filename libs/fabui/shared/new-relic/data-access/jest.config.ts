import jestConfigBuilder from '../../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/shared/new-relic/data-access', {
  coverageThreshold: {
      global: {
        statements: 100,
        branches: 87,
        functions: 100,
        lines: 100,
      },
    }
});
