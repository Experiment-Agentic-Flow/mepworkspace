import jestConfigBuilder from '../../jest.config-builder.mts';

export default jestConfigBuilder('hcui', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 88,
      functions: 93,
      lines: 98,
    },
  },
});
