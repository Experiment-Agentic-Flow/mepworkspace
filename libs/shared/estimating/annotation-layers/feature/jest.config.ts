import jestConfigBuilder from '../../../../../jest.config-builder.mts';


export default jestConfigBuilder('shared/estimating/annotation-layers/feature', {
    coverageThreshold: {
      global: {
        statements: 100,
        branches: 100,
        functions: 96,
        lines: 100,
      },
    },
  });

