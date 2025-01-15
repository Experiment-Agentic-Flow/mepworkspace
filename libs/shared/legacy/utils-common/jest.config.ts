import jestConfigBuilder from '../../../../jest.config-builder';


export default jestConfigBuilder('shared/legacy/utils-common', {
	coverageThreshold: {
      global: {
        statements: 97.36,
        branches: 96.77,
        functions: 96.8,
        lines: 97.9,
      },
    },
});
