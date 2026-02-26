import jestConfigBuilder from '../../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/shared/api-messages/data-access', {
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 19,
      functions: 80,
      lines: 80,
    },
  },
});
