// eslint-disable-next-line @nx/enforce-module-boundaries
import jestConfigBuilder from '../../../jest.config-builder.mts';


export default jestConfigBuilder('analytics-portal/data-sharing', {
    coverageThreshold: {
      global: {
        statements: 75,
        branches: 60,
        functions: 75,
        lines: 75,
      },
    },
  });
