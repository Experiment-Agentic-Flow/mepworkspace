import jestConfigBuilder from '../../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/shared/api-messages/data-access', {
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 84,
      functions: 90,
      lines: 90,
    },
  },
});
