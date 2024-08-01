import jestConfigBuilder from '../../../../jest.config-builder';


export default jestConfigBuilder('hcui/typicals/feature', {
    coverageThreshold: {
      global: {
        statements: 100,
          branches: 96,
          functions: 100,
          lines: 100,
      },
    },
});
