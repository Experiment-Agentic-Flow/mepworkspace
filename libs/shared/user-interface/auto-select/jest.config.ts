import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('shared/user-interface/auto-select', {
    coverageThreshold: {
      global: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
});
