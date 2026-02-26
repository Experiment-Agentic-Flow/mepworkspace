import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/platform/mep-license/data-access', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 100,
        functions: 98,
        lines: 99,
      },
    }
});
