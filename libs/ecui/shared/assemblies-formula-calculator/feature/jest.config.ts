import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/assemblies-formula-calculator/feature', {
	coverageThreshold: {
		global: {
			statements: 96,
			branches: 86,
			functions: 87,
			lines: 98,
		},
	},
});
