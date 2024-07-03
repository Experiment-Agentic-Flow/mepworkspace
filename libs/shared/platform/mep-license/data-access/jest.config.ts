import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/platform/mep-license/data-access', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 100,
      functions: 94,
      lines: 98,
    },
  },
});
