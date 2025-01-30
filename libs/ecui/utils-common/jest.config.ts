import jestConfigBuilder from '../../../jest.config-builder';

export default jestConfigBuilder('ecui/utils-common', {
    coverageThreshold: {
      global: {
        statements: 86,
        branches: 82,
        functions: 77,
        lines: 87,
      },
    },
  });
  