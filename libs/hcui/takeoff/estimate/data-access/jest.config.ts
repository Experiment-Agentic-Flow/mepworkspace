import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/estimate/data-access', {
  coverageThreshold: {
    global: {
      functions: 98,
      statements: 99,
      branches: 99,
      lines: 99,
    },
  },
});
