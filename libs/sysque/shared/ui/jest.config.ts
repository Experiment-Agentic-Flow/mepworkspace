
import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('sysque/shared/ui',{
    coverageThreshold: {
      global: {
        statements: 98,
        branches: 93,
        functions: 99,
        lines: 98,
      },
    }
});
