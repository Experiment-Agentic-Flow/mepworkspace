import jestConfigBuilder from '../../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/content/distributor/pricing/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 19,
      functions: 99,
      lines: 100,
    },
  },
});
