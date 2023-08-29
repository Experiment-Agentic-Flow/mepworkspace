// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig('hcui/summary/feature');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      check: {
        emitWarning: false,
        // HON-23316 - Add missing tests
        global: {
          statements: 95,
          branches: 91,
          functions: 95,
          lines: 95
        }
      }
    }
  });
};
