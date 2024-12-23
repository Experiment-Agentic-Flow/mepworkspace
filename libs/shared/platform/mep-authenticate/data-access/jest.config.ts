import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/platform/mep-authenticate/data-access', {
    coverageThreshold: {
      global: {
        statements: 99,
        branches: 98,
        functions: 98,
        lines: 99,
      },
    },
});
