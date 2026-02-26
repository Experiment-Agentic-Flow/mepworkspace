import jestConfigBuilder from '../../../../../jest.config-builder.mts';


export default jestConfigBuilder('shared/application/login-orchestration/data-access', {
    coverageThreshold: {
      global: {
        statements: 100,
        branches: 19,
        functions: 100,
        lines: 100,
      },
    },
});
