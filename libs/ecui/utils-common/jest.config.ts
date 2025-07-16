import jestConfigBuilder from '../../../jest.config-builder';

export default jestConfigBuilder('ecui/utils-common', {
    coverageThreshold: {
      global: {
        statements: 98,
        branches: 98,
        functions: 92,
        lines: 98,
      },
    },
  });
  