import jestConfigBuilder from '../../../../jest.config-builder.mts';


export default jestConfigBuilder('livecount/jobs/feature', {
    coverageThreshold: {
      global: {
        statements: 100,
        branches: 19,
        functions: 100,
        lines: 100,
      },
    },
  });
