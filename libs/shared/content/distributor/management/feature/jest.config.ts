import jestConfigBuilder from '../../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/content/distributor/management/feature', {
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 75,
      functions: 94,
      lines: 94,
    },
  }
});