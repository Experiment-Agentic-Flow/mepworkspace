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
      outputDir: '../../../../../testreports/shared-estimating-drawings-data-access',
      outputFile: 'shared-estimating-drawings-data-access.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-estimating-drawings-data-access/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 99,
          branches: 95,
          functions: 97,
          lines: 98,
        },
      },
    },
  });
};
