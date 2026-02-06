import jestConfigBuilder from '../../../../jest.config-builder';

const config = jestConfigBuilder('shared/profile-panel/data-access');

export default {
  ...config,
  coveragePathIgnorePatterns: [
    ...(config.coveragePathIgnorePatterns || []),
    'user-profile.service.ts',
  ],
};
