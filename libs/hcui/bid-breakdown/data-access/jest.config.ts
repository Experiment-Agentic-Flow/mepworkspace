import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('hcui/bid-breakdown/data-access', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
});
