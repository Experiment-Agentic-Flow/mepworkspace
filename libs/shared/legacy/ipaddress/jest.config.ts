import jestConfigBuilder from '../../.../../../../jest.config-builder';

export default jestConfigBuilder('shared/legacy/ipaddress', {
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 93,
      lines: 95,
      statements: 96,
    },
  },
});
