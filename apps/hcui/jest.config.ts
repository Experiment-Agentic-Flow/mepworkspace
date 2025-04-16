import jestConfigBuilder from '../../jest.config-builder';

export default jestConfigBuilder('hcui', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 89,
      functions: 93,
      lines: 98,
    },
  },
});
