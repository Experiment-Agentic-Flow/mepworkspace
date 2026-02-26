import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('sysque/toolbelt/feature', {
    coverageThreshold: {
      global: {
        statements: 92,
        branches: 77,
        functions: 90,
        lines: 92,
      },
    }
});
