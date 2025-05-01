import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('hcui/shared/reports/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
});