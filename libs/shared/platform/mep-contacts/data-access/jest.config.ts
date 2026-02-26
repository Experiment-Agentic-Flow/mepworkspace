import jestConfigBuilder from '../../../../../jest.config-builder.mts';


export default jestConfigBuilder('shared/platform/mep-contacts/data-access', {
    coverageThreshold: {
      global: {
        functions: 96,
        statements: 98,
        branches: 99,
        lines: 97,
      },
    },
  });