import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/platform/mep-authenticate/data-access', {
    coverageThreshold: {
      global: {
        statements: 100,
        branches: 19,
        functions: 100,
        lines: 100,
      },
    },
});
