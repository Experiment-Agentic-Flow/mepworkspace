import jestConfigBuilder from '../../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/shared/api-messages/data-access', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 84,
      functions: 97,
      lines: 97,
    },
  },
});
