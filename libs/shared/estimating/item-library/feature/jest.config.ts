import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/item-library/feature', {
  coverageThreshold: {
    global: {
      functions: 96,
      statements: 98,
      branches: 100,
      lines: 98,
    },
  },
});
