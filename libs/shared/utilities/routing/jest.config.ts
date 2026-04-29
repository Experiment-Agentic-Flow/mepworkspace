import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/utilities/routing', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 75,
      functions: 100,
      lines: 100,
    },
  },
});
