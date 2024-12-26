import jestConfigBuilder from '../../../../jest.config-builder';


export default jestConfigBuilder('hcui/shared/ui', {
    coverageThreshold: {
      global: {
        statements: 98,
        branches: 96,
        functions: 96,
        lines: 98,
      },
    },
  });
