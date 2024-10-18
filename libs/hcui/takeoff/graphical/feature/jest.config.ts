import jestConfigBuilder from '../../../../../jest.config-builder';


  export default jestConfigBuilder("hcui/takeoff/graphical/feature", {
      coverageThreshold: {
        global: {
          statements: 99,
          branches: 99,
          functions: 99,
          lines: 99,
        },
      },
    });
   

  