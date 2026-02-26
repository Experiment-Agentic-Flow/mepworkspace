import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/summary/feature', {
  coverageThreshold: {
    // HON-23316 - Add missing tests
    global: {
      statements: 96,
      branches: 19,
      functions: 94,
      lines: 96,
    },
  },
});
