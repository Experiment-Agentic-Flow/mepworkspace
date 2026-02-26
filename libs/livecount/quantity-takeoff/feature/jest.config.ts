import jestConfigBuilder from '../../../../jest.config-builder.mts';
import { join } from 'path';

const config = jestConfigBuilder('livecount/quantity-takeoff/feature', {
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 94,
        functions: 97,
        lines: 98,
      },
    }
});

export default config;
