import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/annotations/feature', {
  coverageThreshold: {
    global: {
      statements: 92,
      branches: 94,
      functions: 89,
      lines: 92,
    },
  },
});
