import jestConfigBuilder from '../../jest.config-builder.mts';


export default jestConfigBuilder('analytics-portal', {
    coverageThreshold: {
      global: {
        statements: 75,
        branches: 60,
        functions: 75,
        lines: 75,
      },
    },
  });
 
