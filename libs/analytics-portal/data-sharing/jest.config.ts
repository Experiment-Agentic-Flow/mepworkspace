// eslint-disable-next-line @nx/enforce-module-boundaries
import jestConfigBuilder from '../../../jest.config-builder.mts';

export default jestConfigBuilder('analytics-portal/data-sharing', {
  coverageThreshold: {
    global: {
      statements: 89,
      branches: 81,
      functions: 75,
      lines: 89,
    },
  },
});
