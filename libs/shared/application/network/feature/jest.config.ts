import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/application/network/feature', {
  coveragePathIgnorePatterns: ['shared/application/network/feature/src/lib/transloco.scope.ts'],
});
