import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('hcui/takeoff/estimate/ui', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 100,
      functions: 96,
      lines: 99,
    },
  },
});
