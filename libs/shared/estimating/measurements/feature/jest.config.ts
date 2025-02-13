import jestConfigBuilder from '../../../../../jest.config-builder';

export default module.exports = jestConfigBuilder('shared/estimating/measurements/feature', {
  coveragePathIgnorePatterns: ['shared/estimating/measurements/feature/src/lib/transloco.scope.ts'],
});
