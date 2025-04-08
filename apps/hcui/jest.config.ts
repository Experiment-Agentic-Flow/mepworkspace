import jestConfigBuilder from '../../jest.config-builder';

export default jestConfigBuilder('hcui', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 92,
      functions: 93,
      lines: 98,
    },
  },
});
