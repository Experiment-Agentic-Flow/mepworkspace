import jestConfigBuilder from '../../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/shared/api-messages/feature', {
  coverageThreshold: {
      global: {
        statements: 95,
        branches: 83,
        functions: 100,
        lines: 95,
      },
    }
});