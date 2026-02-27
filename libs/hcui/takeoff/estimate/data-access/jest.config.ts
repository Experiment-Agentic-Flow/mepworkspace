import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/estimate/data-access', {
  coverageThreshold: {
    global: {
      functions: 100,
      statements: 100,
      branches: 100,
      lines: 100,
    },
  },
});
