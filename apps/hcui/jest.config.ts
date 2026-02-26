import jestConfigBuilder from '../../jest.config-builder.mts';

export default jestConfigBuilder('hcui', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 88,
      functions: 96,
      lines: 98,
    },
  },
});
