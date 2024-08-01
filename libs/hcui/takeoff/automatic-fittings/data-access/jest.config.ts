import jestConfigBuilder from '../../../../../jest.config-builder';


export default jestConfigBuilder('hcui/takeoff/automatic-fittings/data-access', {
    coverageThreshold: {
      global: {
        statements: 98,
          branches: 86,
          functions: 100,
          lines: 97,
      },
    },
  });




