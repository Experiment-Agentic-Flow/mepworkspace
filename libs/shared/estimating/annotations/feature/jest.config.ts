import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/annotations/feature', {
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 93,
      functions: 91,
      lines: 95,
    },
  },
});
