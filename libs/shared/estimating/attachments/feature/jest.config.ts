import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/attachments/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 92,
      functions: 100,
      lines: 100,
    },
  },
});
