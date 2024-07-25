import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/item-library/feature',{
    //coverage will be brought up to 100% in HON-27836
    coverageThreshold: {
        global: {
          functions: 97.56,
          statements: 99.38,
          branches: 98.52,
          lines: 99.34,
        },
      },
});
