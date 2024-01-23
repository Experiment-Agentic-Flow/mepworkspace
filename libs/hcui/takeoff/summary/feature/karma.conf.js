// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig('hcui/takeoff/summary/feature');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      check: {
        emitWarning: false,
        // HON-23316 - Add missing tests
        global: {
          statements: 96,
          branches: 92,
          functions: 94,
          lines: 96,
        },
      },
    },
  });
};
