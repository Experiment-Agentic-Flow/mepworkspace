import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('hcui/typicals/data-access', {
  coverageThreshold: {
    global: {
      functions: 66,
      statements: 90,
      branches: 50,
      lines: 89,
    },
  },
});