// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig('ecui/shared/components');
  config.set({
    ...baseConfig,
  coverageReporter: {
    ...baseConfig.coverageReporter,
    check: {
      emitWarning: false,
      global: {
        statements: 90,
        branches: 85,
        functions: 90,
        lines: 90
      }
    }
  }
});
};
