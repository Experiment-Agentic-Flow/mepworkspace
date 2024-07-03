// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig('hcui/takeoff/graphical/feature');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      check: {
        emitWarning: false,
        global: {
          // https://jira.trimble.tools/browse/HON-23367: Improve test coverage
          statements: 96,
          branches: 91,
          functions: 100,
          lines: 96,
        },
      },
    },
  });
};
