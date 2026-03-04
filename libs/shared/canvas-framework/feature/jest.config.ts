import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/canvas-framework/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 91,
      functions: 100,
      lines: 100,
    },
  },
});
