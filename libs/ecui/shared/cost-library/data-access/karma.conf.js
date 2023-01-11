// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig('ecui/shared/cost-library/data-access');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      check: {
        emitWarning: false,
        global: {
          statements: 65,
          branches: 20,
          functions: 72,
          lines: 66
        }
      }
    }
  });
};
