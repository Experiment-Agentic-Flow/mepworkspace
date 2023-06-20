// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig('livecount/quantity-takeoff/feature');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      check: {
        emitWarning: false,
        global: {
          statements: 90,
          branches: 79,
          functions: 84,
          lines: 90,
        },
      },
    }
  });
};