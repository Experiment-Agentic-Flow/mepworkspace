import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('shared/user-interface/mep-slider-panel', {
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 95,
      functions: 80,
      lines: 95,
    },
  },
});
