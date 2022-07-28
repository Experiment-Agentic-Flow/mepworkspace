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
      outputDir: '../../../../../testreports/shared-platform-mep-authenticate-data-access',
      outputFile: 'shared-platform-mep-authenticate-data-access.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../testreports/shared-platform-mep-authenticate-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 98,
          branches: 96,
          functions: 99,
          lines: 98,
        },
      },
    },
  });
};
