import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('shared/user-profile/feature', {
	coveragePathIgnorePatterns: ['<rootDir>/src/lib/config/user-profile-feature.config.ts'],
});
