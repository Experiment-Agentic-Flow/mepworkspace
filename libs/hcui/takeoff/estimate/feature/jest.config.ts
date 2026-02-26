import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/estimate/feature', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 19,
      functions: 94,
      lines: 97,
    },
  },
});
