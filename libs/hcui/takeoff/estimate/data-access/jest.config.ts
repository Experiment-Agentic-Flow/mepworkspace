import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('hcui/takeoff/estimate/data-access', {
  coverageThreshold: {
    global: {
      functions: 99,
      statements: 99,
      branches: 99,
      lines: 99,
    },
  },
});
