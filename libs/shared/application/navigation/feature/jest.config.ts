import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/application/navigation/feature', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 95,
        functions: 96,
        lines: 99,
      },
    }
});
