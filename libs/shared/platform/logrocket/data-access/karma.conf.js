// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../testreports/shared-platform-logrocket-data-access',
      outputFile: 'shared-platform-logrocket-data-access.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-platform-logrocket-data-access/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 93,
          branches: 90,
          functions: 83,
          lines: 93,
        },
      },
    },
  });
};

