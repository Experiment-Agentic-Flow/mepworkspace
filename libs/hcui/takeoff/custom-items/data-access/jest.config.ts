import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/custom-items/data-access', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 89,
      functions: 100,
      lines: 100,
    },
  },
});
