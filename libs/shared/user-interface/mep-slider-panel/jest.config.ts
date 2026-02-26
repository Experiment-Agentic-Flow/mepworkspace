import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/user-interface/mep-slider-panel', {
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 19,
      functions: 80,
      lines: 95,
    },
  },
});
