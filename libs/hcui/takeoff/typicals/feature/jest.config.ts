import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('hcui/takeoff/typicals/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 97,
      functions: 100,
      lines: 100,
    },
  },
});