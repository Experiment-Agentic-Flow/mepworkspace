import jestConfigBuilder from '../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/utils-common', {
  coverageThreshold: {
    global: {
      statements: 87,
      branches: 80,
      functions: 82,
      lines: 87,
    },
  },
});
