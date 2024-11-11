import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('hcui/closeout/data-access', {
  coverageThreshold: {
    global: {
      functions: 99,
      statements: 99,
      branches: 96,
      lines: 99,
    },
  },
});
