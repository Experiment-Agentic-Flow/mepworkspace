import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/platform/mep-authenticate/data-access', {
    coverageThreshold: {
      global: {
        statements: 99,
        branches: 100,
        functions: 99,
        lines: 99,
      },
    },
});
