import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/annotations/util', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 98,
      functions: 100,
      lines: 98,
    },
  },
});
