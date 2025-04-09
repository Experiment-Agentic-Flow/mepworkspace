import jestConfigBuilder from '../../jest.config-builder';

export default jestConfigBuilder('livecount', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 95,
      functions: 95,
      lines: 98,
    },
  },
});
