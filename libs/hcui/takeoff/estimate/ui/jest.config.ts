import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/estimate/ui', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 100,
      functions: 95,
      lines: 99,
    },
  },
});
