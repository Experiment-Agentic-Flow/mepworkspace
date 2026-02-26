import jestConfigBuilder from '../../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/content/distributor/management/feature', {
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 81,
        functions: 98,
        lines: 98,
      },
    }});